import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3002/api'

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('access_token')
      if (token) {
        headers.set('Authorization', `Bearer ${token}`)
      }
      return headers
    },
  }),
  tagTypes: ['Auth', 'Character', 'Battle', 'Inventory', 'Pet', 'Quest'],
  endpoints: (builder) => ({
    // Auth endpoints
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['Auth'],
    }),
    register: builder.mutation({
      query: (credentials) => ({
        url: '/auth/register',
        method: 'POST',
        body: credentials,
      }),
    }),
    getProfile: builder.query({
      query: () => '/auth/profile',
      providesTags: ['Auth'],
    }),

    // Character endpoints
    getCharacter: builder.query({
      query: (id) => `/characters/${id}`,
      providesTags: ['Character'],
    }),
    createCharacter: builder.mutation({
      query: (data) => ({
        url: '/characters',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Character', 'Auth'],
    }),

    // Battle endpoints
    startInstance: builder.mutation({
      query: (instanceId) => ({
        url: '/battle/instance/start',
        method: 'POST',
        body: { instanceId },
      }),
    }),
    simulateBattle: builder.mutation({
      query: (data) => ({
        url: '/battle/simulate',
        method: 'POST',
        body: data,
      }),
    }),
    finishBattle: builder.mutation({
      query: (battleId) => ({
        url: `/battle/${battleId}/finish`,
        method: 'POST',
      }),
      invalidatesTags: ['Character', 'Inventory'],
    }),

    // Inventory endpoints
    getInventory: builder.query({
      query: () => '/inventory',
      providesTags: ['Inventory'],
    }),
    useItem: builder.mutation({
      query: (data) => ({
        url: '/inventory/use',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Inventory', 'Character'],
    }),
    enhanceEquipment: builder.mutation({
      query: (data) => ({
        url: '/inventory/enhance',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Inventory'],
    }),

    // Pet endpoints
    getPets: builder.query({
      query: () => '/pets',
      providesTags: ['Pet'],
    }),
    catchPet: builder.mutation({
      query: (data) => ({
        url: '/pets/catch',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Pet', 'Character'],
    }),
    activatePet: builder.mutation({
      query: (data) => ({
        url: '/pets/activate',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Pet', 'Character'],
    }),

    // Quest endpoints
    getDailyQuests: builder.query({
      query: () => '/quests/daily',
      providesTags: ['Quest'],
    }),
    acceptQuest: builder.mutation({
      query: (data) => ({
        url: '/quests/accept',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Quest'],
    }),
    completeQuest: builder.mutation({
      query: (data) => ({
        url: '/quests/complete',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Quest', 'Character', 'Inventory'],
    }),

    // Static data
    getSects: builder.query({
      query: () => '/data/sects',
    }),
    getPetTemplates: builder.query({
      query: () => '/data/pets',
    }),
  }),
})

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetProfileQuery,
  useGetCharacterQuery,
  useCreateCharacterMutation,
  useStartInstanceMutation,
  useSimulateBattleMutation,
  useFinishBattleMutation,
  useGetInventoryQuery,
  useUseItemMutation,
  useEnhanceEquipmentMutation,
  useGetPetsQuery,
  useCatchPetMutation,
  useActivatePetMutation,
  useGetDailyQuestsQuery,
  useAcceptQuestMutation,
  useCompleteQuestMutation,
  useGetSectsQuery,
  useGetPetTemplatesQuery,
} = api
