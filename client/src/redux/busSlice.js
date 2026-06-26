import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../services/api";

export const searchBuses = createAsyncThunk(
  "bus/search",
  async (params, { rejectWithValue }) => {
    try {
      const { data } = await API.get("/search", { params });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Search failed");
    }
  }
);

export const fetchBuses = createAsyncThunk("bus/fetchAll", async () => {
  const { data } = await API.get("/buses");
  return data;
});

const busSlice = createSlice({
  name: "bus",
  initialState: {
    buses: [],
    stats: { total: 0, active: 0, inactive: 0, cancelled: 0 },
    loading: false,
    error: null,
    filters: {},
    sort: "eta",
  },
  reducers: {
    setFilters: (state, action) => { state.filters = action.payload; },
    setSort: (state, action) => { state.sort = action.payload; },
    updateBusLocation: (state, action) => {
      const idx = state.buses.findIndex((b) => b._id === action.payload.busId);
      if (idx !== -1) {
        state.buses[idx] = { ...state.buses[idx], location: action.payload, currentSpeed: action.payload.speed };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchBuses.pending, (state) => { state.loading = true; })
      .addCase(searchBuses.fulfilled, (state, action) => {
        state.loading = false;
        state.buses = action.payload.buses || [];
        state.stats = action.payload.stats || state.stats;
      })
      .addCase(searchBuses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchBuses.fulfilled, (state, action) => {
        state.buses = action.payload.buses || [];
        state.stats = action.payload.stats || state.stats;
      });
  },
});

export const { setFilters, setSort, updateBusLocation } = busSlice.actions;
export default busSlice.reducer;
