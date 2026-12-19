"use client";

import { roleLabel, bidiSafe } from '@/i18n/ar/dashboard';
import { common } from '@/i18n/ar/common';
import React, { useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import {
    fetchRoles,
    fetchCategories,
    fetchSubCategories,
    fetchUsers,
    fetchStatuses
} from '@/store/slices/lookup.slice';
import { CustomSelect } from './CustomSelect';

type LookupType = 'roles' | 'categories' | 'subCategories' | 'users' | 'statuses';

interface LookupSelectProps {
    type: LookupType;
    value: string | number;
    onChange: (value: string | number) => void;
    parentId?: number; // For subCategories linked to categories
    placeholder?: string;
    disabled?: boolean;
    label?: string;
    className?: string;
}

/**
 * A select that that automatically fetches and displays 
 * data from the centralized Lookup Module.
 */
export const LookupSelect: React.FC<LookupSelectProps> = ({
    type,
    value,
    onChange,
    parentId,
    placeholder,
    disabled,
    label,
    className
}) => {
    const dispatch = useAppDispatch();
    const lookups = useAppSelector(state => state.lookups);

    useEffect(() => {
        const fetchIfNeeded = async () => {
            switch (type) {
                case 'roles':
                    if (lookups.roles.length === 0) await dispatch(fetchRoles());
                    break;
                case 'categories':
                    if (lookups.categories.length === 0) await dispatch(fetchCategories());
                    break;
                case 'subCategories':
                    if (parentId) await dispatch(fetchSubCategories(parentId));
                    break;
                case 'users':
                    if (lookups.users.length === 0) await dispatch(fetchUsers());
                    break;
                case 'statuses':
                    if (lookups.statuses.length === 0) await dispatch(fetchStatuses());
                    break;
            }
        };

        fetchIfNeeded();
    }, [dispatch, type, parentId, lookups.roles.length, lookups.categories.length, lookups.users.length, lookups.statuses.length]);

    const missingParent = type === 'subCategories' && !parentId;
    const options = missingParent
        ? []
        : type === 'roles'
            ? lookups.roles.map((o) => ({ ...o, label: roleLabel(o.value) }))
            : (lookups[type] || []).map((o) => ({ ...o, label: bidiSafe(o.label) }));

    return (
        <CustomSelect
            options={options}
            value={missingParent ? '' : value}
            onChange={onChange}
            placeholder={missingParent ? common.selectCategoryFirst : placeholder}
            disabled={disabled || missingParent}
            label={label}
            className={className}
        />
    );
};
