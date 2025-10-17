import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface CharacterState {
  currentCharacter: any | null
  characterId: string | null
}

const initialState: CharacterState = {
  currentCharacter: null,
  characterId: localStorage.getItem('characterId'),
}

const characterSlice = createSlice({
  name: 'character',
  initialState,
  reducers: {
    setCharacter: (state, action: PayloadAction<any>) => {
      state.currentCharacter = action.payload
      state.characterId = action.payload._id || action.payload.id
      localStorage.setItem('characterId', state.characterId!)
    },
    clearCharacter: (state) => {
      state.currentCharacter = null
      state.characterId = null
      localStorage.removeItem('characterId')
    },
  },
})

export const { setCharacter, clearCharacter } = characterSlice.actions
export default characterSlice.reducer
