import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { createDemoData } from '../data/demoData'
import { loadState, saveState } from '../utils/storage'
import { createId } from '../utils/id'
import { sortCast, sortScenes } from '../utils/schedule'

/** Pure reducer: all state changes go through here, which keeps it easy to test. */
export function callSheetReducer(state, action) {
  switch (action.type) {
    case 'shoot/update':
      return { ...state, shoot: { ...state.shoot, ...action.values } }
    case 'scene/add':
      return { ...state, scenes: [...state.scenes, { id: createId(), ...action.values }] }
    case 'scene/addMany':
      return {
        ...state,
        scenes: [...state.scenes, ...action.items.map((values) => ({ id: createId(), ...values }))],
      }
    case 'scene/update':
      return {
        ...state,
        scenes: state.scenes.map((s) => (s.id === action.id ? { ...s, ...action.values } : s)),
      }
    case 'scene/delete':
      return { ...state, scenes: state.scenes.filter((s) => s.id !== action.id) }
    case 'cast/add':
      return { ...state, cast: [...state.cast, { id: createId(), ...action.values }] }
    case 'cast/update':
      return {
        ...state,
        cast: state.cast.map((m) => (m.id === action.id ? { ...m, ...action.values } : m)),
      }
    case 'cast/delete':
      return { ...state, cast: state.cast.filter((m) => m.id !== action.id) }
    case 'replace':
      return action.state
    default:
      return state
  }
}

const CallSheetContext = createContext(null)

export function CallSheetProvider({ children }) {
  const initial = useRef(null)
  if (initial.current === null) initial.current = loadState()

  const [state, dispatch] = useReducer(callSheetReducer, initial.current.state)
  const [saveFailed, setSaveFailed] = useState(false)
  const loadStatus = initial.current.status

  // Persist after every change (including the first render, so demo data is saved).
  useEffect(() => {
    setSaveFailed(!saveState(state))
  }, [state])

  const actions = useMemo(
    () => ({
      updateShoot: (values) => dispatch({ type: 'shoot/update', values }),
      addScene: (values) => dispatch({ type: 'scene/add', values }),
      addScenes: (items) => dispatch({ type: 'scene/addMany', items }),
      updateScene: (id, values) => dispatch({ type: 'scene/update', id, values }),
      deleteScene: (id) => dispatch({ type: 'scene/delete', id }),
      addCast: (values) => dispatch({ type: 'cast/add', values }),
      updateCast: (id, values) => dispatch({ type: 'cast/update', id, values }),
      deleteCast: (id) => dispatch({ type: 'cast/delete', id }),
      resetToDemo: () => dispatch({ type: 'replace', state: createDemoData() }),
      replaceAll: (next) => dispatch({ type: 'replace', state: next }),
    }),
    [],
  )

  const sortedScenes = useMemo(() => sortScenes(state.scenes), [state.scenes])
  const sortedCast = useMemo(() => sortCast(state.cast), [state.cast])

  const value = useMemo(
    () => ({ ...state, sortedScenes, sortedCast, saveFailed, loadStatus, ...actions }),
    [state, sortedScenes, sortedCast, saveFailed, loadStatus, actions],
  )

  return <CallSheetContext.Provider value={value}>{children}</CallSheetContext.Provider>
}

export function useCallSheet() {
  const context = useContext(CallSheetContext)
  if (!context) throw new Error('useCallSheet must be used inside <CallSheetProvider>')
  return context
}

