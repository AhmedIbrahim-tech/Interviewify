<#
  Arabic content migration for the Interviewify database (SQL Server).

  -Mode Check     read-only: reports what each row would do (default)
  -Mode Apply     writes the Arabic content
  -Mode Rollback  restores the values recorded in the pre-migration export

  Safe to re-run: a row is written only while it still holds the value recorded in the export.
  Rows already in the target state are skipped; rows edited by someone else are reported as
  "conflict" and left alone. All writes happen in one transaction with parameterised commands.
  Question Title/Answer (English source) are never touched; Arabic goes to TitleAr/AnswerAr.
#>
param(
    [ValidateSet('Check', 'Apply', 'Rollback')][string]$Mode = 'Check',
    [string]$Server = '(localdb)\MSSQLLocalDB',
    [string]$Database = 'Interviewify',
    # Keep categories and modules in today's on-screen order (names are sorted when DisplayOrder ties).
    [switch]$KeepOrder
)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$before = [IO.File]::ReadAllText("$root\backup\content-before-arabic.json") -replace "`r|`n", '' | ConvertFrom-Json

$target = @{ C = @{}; S = @{}; Q = @{} }
foreach ($line in [IO.File]::ReadAllLines("$root\content-ar.txt", [Text.Encoding]::UTF8)) {
    if (-not $line) { continue }
    $p = $line.Split([char[]]'|', 4)
    $target[$p[0]][[int]$p[1]] = @($p[2..($p.Length - 1)])
}

# Current on-screen order: DisplayOrder, then name. Numbered in steps of 10.
$order = @{ Categories = @{}; SubCategories = @{} }
$i = 0; foreach ($r in ($before.categories | Sort-Object DisplayOrder, Name)) { $i += 10; $order.Categories[[int]$r.Id] = $i }
$i = 0; foreach ($r in ($before.subCategories | Sort-Object DisplayOrder, Name)) { $i += 10; $order.SubCategories[[int]$r.Id] = $i }

$plan = @()
foreach ($set in @(@('Categories', $before.categories, 'C'), @('SubCategories', $before.subCategories, 'S'))) {
    $table, $rows, $key = $set
    foreach ($r in $rows) {
        $old = [ordered]@{ Name = $r.Name }; $new = [ordered]@{ Name = $target[$key][[int]$r.Id][0] }
        if ($KeepOrder) { $old.DisplayOrder = [int]$r.DisplayOrder; $new.DisplayOrder = $order[$table][[int]$r.Id] }
        $plan += [pscustomobject]@{ Table = $table; Id = [int]$r.Id; Old = $old; New = $new }
    }
}
foreach ($q in $before.questions) {
    $t = $target.Q[[int]$q.Id]
    if (-not $t) { throw "No translation for question $($q.Id)" }
    $plan += [pscustomobject]@{ Table = 'Questions'; Id = [int]$q.Id
        Old = [ordered]@{ TitleAr = $q.TitleAr; AnswerAr = $q.AnswerAr }
        New = [ordered]@{ TitleAr = $t[0]; AnswerAr = $t[1] } }
}

$cn = New-Object System.Data.SqlClient.SqlConnection "Server=$Server;Database=$Database;Integrated Security=True;TrustServerCertificate=True"
$cn.Open()
$tx = $cn.BeginTransaction()
function New-Cmd($text, $values) {
    $c = $cn.CreateCommand(); $c.Transaction = $tx; $c.CommandText = $text
    foreach ($k in $values.Keys) {
        $v = $values[$k]
        if ($k -like '*Id' -or $k -like '*DisplayOrder') { $p = $c.Parameters.Add("@$k", [Data.SqlDbType]::Int) }
        else { $p = $c.Parameters.Add("@$k", [Data.SqlDbType]::NVarChar, -1) }
        if ($null -eq $v) { $p.Value = [DBNull]::Value } else { $p.Value = $v }
    }
    $c
}
function Test-Same($row, $values) {
    foreach ($k in $values.Keys) {
        $current = if ($row[$k] -is [DBNull]) { $null } else { $row[$k] }
        if (($null -eq $current) -ne ($null -eq $values[$k])) { return $false }
        if ($null -ne $current -and -not [string]::Equals([string]$current, [string]$values[$k], 'Ordinal')) { return $false }
    }
    $true
}

$result = @{ written = 0; wouldWrite = 0; alreadyDone = 0; conflict = 0; missing = 0 }
try {
    foreach ($item in $plan) {
        $from, $to = if ($Mode -eq 'Rollback') { $item.New, $item.Old } else { $item.Old, $item.New }
        $cols = @($from.Keys)
        $reader = (New-Cmd "SELECT $($cols -join ', ') FROM $($item.Table) WITH (UPDLOCK) WHERE Id = @Id" @{ Id = $item.Id }).ExecuteReader()
        $row = $null
        if ($reader.Read()) { $row = @{}; foreach ($c in $cols) { $row[$c] = $reader[$c] } }
        $reader.Close()

        if ($null -eq $row) { $result.missing++; Write-Output "missing  $($item.Table) $($item.Id)" }
        elseif (Test-Same $row $to) { $result.alreadyDone++ }
        elseif (-not (Test-Same $row $from)) { $result.conflict++; Write-Output "conflict $($item.Table) $($item.Id)" }
        elseif ($Mode -eq 'Check') { $result.wouldWrite++ }
        else {
            $values = [ordered]@{ Id = $item.Id }; foreach ($c in $cols) { $values[$c] = $to[$c] }
            $assign = ($cols | ForEach-Object { "$_ = @$_" }) -join ', '
            if ((New-Cmd "UPDATE $($item.Table) SET $assign WHERE Id = @Id" $values).ExecuteNonQuery() -ne 1) { throw "Unexpected row count: $($item.Table) $($item.Id)" }
            $result.written++
        }
    }
    if ($Mode -eq 'Check') { $tx.Rollback() } else { $tx.Commit() }
}
catch { $tx.Rollback(); throw }
finally { $cn.Close() }
Write-Output ("{0} {1}: rows={2} written={3} wouldWrite={4} alreadyDone={5} conflict={6} missing={7}" -f $Mode, $Database, $plan.Count, $result.written, $result.wouldWrite, $result.alreadyDone, $result.conflict, $result.missing)
