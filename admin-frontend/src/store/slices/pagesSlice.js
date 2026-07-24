import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

// Async thunks
export const fetchPages = createAsyncThunk(
  'pages/fetchPages',
  async (params = {}, { rejectWithValue }) => {
    try {
      const query = new URLSearchParams(params).toString();
      const response = await api.get(`/content/pages?${query}`);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch pages');
    }
  }
);

export const fetchPage = createAsyncThunk(
  'pages/fetchPage',
  async (slug, { rejectWithValue }) => {
    try {
      const response = await api.get(`/content/pages/${slug}`);
      return response.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch page');
    }
  }
);

export const createPage = createAsyncThunk(
  'pages/createPage',
  async (pageData, { rejectWithValue }) => {
    try {
      const response = await api.post('/content/pages', pageData);
      return response.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create page');
    }
  }
);

export const updatePage = createAsyncThunk(
  'pages/updatePage',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/content/pages/${id}`, data);
      return response.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update page');
    }
  }
);

export const deletePage = createAsyncThunk(
  'pages/deletePage',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/content/pages/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete page');
    }
  }
);

const initialState = {
  pages: [],
  currentPage: null,
  isLoading: false,
  isSaving: false,
  error: null,
  total: 0,
  page: 1,
  totalPages: 0
};

const pagesSlice = createSlice({
  name: 'pages',
  initialState,
  reducers: {
    clearCurrentPage: (state) => {
      state.currentPage = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateCurrentPageBlocks: (state, action) => {
      if (state.currentPage) {
        state.currentPage.blocks = action.payload;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch pages
      .addCase(fetchPages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.pages = action.payload.data;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.totalPages = action.payload.pages;
      })
      .addCase(fetchPages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch single page
      .addCase(fetchPage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPage.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentPage = action.payload;
      })
      .addCase(fetchPage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create page
      .addCase(createPage.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(createPage.fulfilled, (state, action) => {
        state.isSaving = false;
        state.pages.unshift(action.payload);
        state.currentPage = action.payload;
      })
      .addCase(createPage.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload;
      })
      // Update page
      .addCase(updatePage.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(updatePage.fulfilled, (state, action) => {
        state.isSaving = false;
        const index = state.pages.findIndex(p => p._id === action.payload._id);
        if (index !== -1) {
          state.pages[index] = action.payload;
        }
        state.currentPage = action.payload;
      })
      .addCase(updatePage.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload;
      })
      // Delete page
      .addCase(deletePage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deletePage.fulfilled, (state, action) => {
        state.isLoading = false;
        state.pages = state.pages.filter(p => p._id !== action.payload);
        if (state.currentPage?._id === action.payload) {
          state.currentPage = null;
        }
      })
      .addCase(deletePage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  }
});

export const { clearCurrentPage, clearError, updateCurrentPageBlocks } = pagesSlice.actions;
export default pagesSlice.reducer;