import { toDateInputValue } from '../utils/time'

const daysFromNow = (days) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return toDateInputValue(date)
}

/**
 * One realistic Kerala demo production for Pauly Jr. Pictures. Entries are
 * deliberately listed out of chronological order so sorting is visible on load.
 */
export function createDemoData() {
  return {
    shoot: {
      productionName: 'Malabar Tides',
      shootDate: daysFromNow(7),
      location: 'Fort Kochi Fishing Harbour, Mattancherry Wharf, Kochi, Kerala',
      crewCall: '06:00',
      notes:
        'Closed set for Scene 24. Coastal monsoon breeze expected; raincoats and spare dry footwear recommended.\nBase camp parking near Mattancherry Wharf gate, shuttle to set every 15 minutes from 5:30 AM.\nBreakfast opens at 5:30 AM; lunch break is called at 12:30 PM.',
    },
    scenes: [
      { id: 'scene-24', number: '24', description: 'Meera confronts Arjun at the empty ice house.', time: '19:00', setting: 'INT', dayNight: 'NIGHT' },
      { id: 'scene-3', number: '3', description: 'Dawn arrival: the trawler pulls into the harbour.', time: '06:30', setting: 'EXT', dayNight: 'DAY' },
      { id: 'scene-11', number: '11', description: 'Meera haggles with a fish vendor at the auction shed.', time: '08:15', setting: 'EXT', dayNight: 'DAY' },
      { id: 'scene-15', number: '15', description: 'Arjun repairs nets while Ananya watches from the jetty.', time: '11:00', setting: 'EXT', dayNight: 'DAY' },
      { id: 'scene-18', number: '18', description: 'Family argument over tea in the harbour-side kitchen.', time: '15:30', setting: 'INT', dayNight: 'DAY' },
      { id: 'scene-22', number: '22', description: 'Meera walks past the Chinese fishing nets as lamps come on.', time: '17:45', setting: 'EXT', dayNight: 'NIGHT' },
    ],
    cast: [
      { id: 'cast-3', actor: 'Roshan Thomas', character: 'Arjun Kurian', callTime: '07:30' },
      { id: 'cast-1', actor: 'Nimisha Nair', character: 'Meera Kurian', callTime: '05:45' },
      { id: 'cast-4', actor: 'Varghese Mathew', character: 'Senior Boatman', callTime: '10:00' },
      { id: 'cast-2', actor: 'Ananya Menon', character: 'Ananya', callTime: '06:30' },
    ],
  }
}

export const EMPTY_SHOOT = {
  productionName: '',
  shootDate: '',
  location: '',
  crewCall: '',
  notes: '',
}
