import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface BattleState {
  currentBattle: any | null
  battleLog: any[]
  isPlaying: boolean
  playbackSpeed: number
  currentRound: number
}

const initialState: BattleState = {
  currentBattle: null,
  battleLog: [],
  isPlaying: false,
  playbackSpeed: 1,
  currentRound: 0,
}

const battleSlice = createSlice({
  name: 'battle',
  initialState,
  reducers: {
    setBattle: (state, action: PayloadAction<any>) => {
      state.currentBattle = action.payload
      state.battleLog = action.payload.battleLog || []
      state.currentRound = 0
    },
    clearBattle: (state) => {
      state.currentBattle = null
      state.battleLog = []
      state.currentRound = 0
      state.isPlaying = false
    },
    setPlaying: (state, action: PayloadAction<boolean>) => {
      state.isPlaying = action.payload
    },
    setPlaybackSpeed: (state, action: PayloadAction<number>) => {
      state.playbackSpeed = action.payload
    },
    setCurrentRound: (state, action: PayloadAction<number>) => {
      state.currentRound = action.payload
    },
  },
})

export const { setBattle, clearBattle, setPlaying, setPlaybackSpeed, setCurrentRound } = battleSlice.actions
export default battleSlice.reducer
