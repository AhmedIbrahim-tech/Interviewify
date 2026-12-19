import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Question, CreateQuestionDto, UpdateQuestionDto } from '@/types/question';
import { questionService } from '@/services/questionService';
import { errors } from '@/i18n/ar/common';

interface QuestionState {
    items: Question[];
    loading: boolean;
    error: string | null;
}

const initialState: QuestionState = {
    items: [],
    loading: false,
    error: null,
};

/**
 * Fetches the question list for the dashboard. The API caps a page at 100, so follow the pages,
 * and stop when a page brings nothing new: today the API ignores the paging parameters on this route.
 */
export const fetchQuestions = createAsyncThunk(
    'questions/fetchAll',
    async (_, { rejectWithValue }) => {
        try {
            const byId = new Map<Question['id'], Question>();
            for (let page = 1; ; page++) {
                const response = await questionService.getQuestionsPaged({ page, pageSize: 100 });
                if (!response.isSuccess || !response.data?.items) return rejectWithValue(response.message);
                const before = byId.size;
                // List items carry no answers; load the question by id before showing or editing it.
                for (const li of response.data.items) byId.set(li.id, { ...li, answer: '', answerAr: null } as Question);
                if (byId.size === before || byId.size >= response.data.totalCount) return [...byId.values()];
            }
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || errors.fetchQuestions);
        }
    }
);

export const addQuestion = createAsyncThunk(
    'questions/add',
    async (data: CreateQuestionDto, { rejectWithValue }) => {
        try {
            const response = await questionService.createQuestion(data);
            if (response.isSuccess) return response.data;
            return rejectWithValue(response.message);
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || errors.createQuestion);
        }
    }
);

export const editQuestion = createAsyncThunk(
    'questions/edit',
    async ({ id, data }: { id: number; data: UpdateQuestionDto }, { rejectWithValue }) => {
        try {
            const response = await questionService.updateQuestion(id, data);
            if (response.isSuccess) return response.data;
            return rejectWithValue(response.message);
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || errors.updateQuestion);
        }
    }
);

export const removeQuestion = createAsyncThunk(
    'questions/remove',
    async (id: number, { rejectWithValue }) => {
        try {
            const response = await questionService.deleteQuestion(id);
            if (response.isSuccess) return id;
            return rejectWithValue(response.message);
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || errors.deleteQuestion);
        }
    }
);

export const toggleQuestionStatus = createAsyncThunk(
    'questions/toggleStatus',
    async (id: number, { rejectWithValue }) => {
        try {
            const response = await questionService.toggleStatus(id);
            if (response.isSuccess && response.data) return response.data;
            return rejectWithValue(response.message);
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || errors.toggleStatus);
        }
    }
);

const questionSlice = createSlice({
    name: 'questions',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchQuestions.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchQuestions.fulfilled, (state, action: PayloadAction<Question[]>) => {
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchQuestions.rejected, (state, action: PayloadAction<any>) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(addQuestion.fulfilled, (state, action: PayloadAction<Question>) => {
                state.items.unshift(action.payload);
            })
            .addCase(editQuestion.fulfilled, (state, action: PayloadAction<Question>) => {
                const index = state.items.findIndex(i => i.id === action.payload.id);
                if (index !== -1) state.items[index] = action.payload;
            })
            .addCase(removeQuestion.fulfilled, (state, action: PayloadAction<number>) => {
                state.items = state.items.filter(i => Number(i.id) !== action.payload);
            })
            .addCase(toggleQuestionStatus.fulfilled, (state, action: PayloadAction<Question>) => {
                const index = state.items.findIndex(i => i.id === action.payload.id);
                if (index !== -1) state.items[index] = action.payload;
            });
    }
});

export const { clearError } = questionSlice.actions;
export default questionSlice.reducer;
