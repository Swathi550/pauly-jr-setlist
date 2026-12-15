import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from './test/renderApp'
import IntroSplash from './components/layout/IntroSplash'
import { STORAGE_KEY } from './utils/storage'
import { decodeShareData, encodeShareData } from './utils/share'
import { createDemoData } from './data/demoData'

const stored = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY))
const sceneHeadings = () =>
  within(screen.getByRole('list', { name: /scenes in chronological order/i }))
    .getAllByRole('listitem')
    .map((item) => within(item).getByText(/^Scene /).textContent)
const castNames = () =>
  within(screen.getByRole('list', { name: /cast in call time order/i }))
    .getAllByRole('listitem')
    .map((item) => item.querySelector('p').textContent)

async function fillScene(user, { number, description, time }) {
  if (number !== undefined) {
    await user.clear(screen.getByLabelText('Scene number'))
    if (number) await user.type(screen.getByLabelText('Scene number'), number)
  }
  if (description !== undefined) {
    await user.clear(screen.getByLabelText('Description'))
    if (description) await user.type(screen.getByLabelText('Description'), description)
  }
  if (time !== undefined) {
    await user.clear(screen.getByLabelText('Scheduled time'))
    if (time) await user.type(screen.getByLabelText('Scheduled time'), time)
  }
}

describe('Scenes', () => {
  it('lists demo scenes in chronological order', () => {
    renderApp('scenes')
    expect(sceneHeadings()).toEqual(['Scene 3', 'Scene 11', 'Scene 15', 'Scene 18', 'Scene 22', 'Scene 24'])
  })

  it('creates a scene, sorts it by time, and persists it', async () => {
    const user = userEvent.setup()
    renderApp('scenes')
    await user.click(screen.getByRole('button', { name: 'Add scene' }))
    await fillScene(user, { number: '7', description: 'Crew rehearses the opening move.', time: '07:15' })
    await user.click(screen.getByRole('radio', { name: 'EXT' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add scene' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(sceneHeadings()).toEqual(['Scene 3', 'Scene 7', 'Scene 11', 'Scene 15', 'Scene 18', 'Scene 22', 'Scene 24'])
    expect(await screen.findByText('Scene 7 added')).toBeInTheDocument()
    const saved = stored().scenes.find((s) => s.number === '7')
    expect(saved).toMatchObject({ time: '07:15', setting: 'EXT', dayNight: '' })
    expect(saved.id).toBeTruthy()
  })

  it('edits a scene and re-sorts it', async () => {
    const user = userEvent.setup()
    renderApp('scenes')
    await user.click(screen.getByRole('button', { name: 'Edit scene 24' }))
    expect(screen.getByLabelText('Scene number')).toHaveValue('24')
    await fillScene(user, { time: '05:00', description: 'Moved up: now a pre-dawn pickup.' })
    await user.click(screen.getByRole('button', { name: 'Save scene' }))

    expect(sceneHeadings()[0]).toBe('Scene 24')
    expect(screen.getByText('Moved up: now a pre-dawn pickup.')).toBeInTheDocument()
    expect(stored().scenes.find((s) => s.number === '24').time).toBe('05:00')
  })

  it('shows validation errors and does not save an invalid scene', async () => {
    const user = userEvent.setup()
    renderApp('scenes')
    await user.click(screen.getByRole('button', { name: 'Add scene' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add scene' }))

    expect(screen.getByText('Enter a scene number.')).toBeInTheDocument()
    expect(screen.getByText('Add a short description of the scene.')).toBeInTheDocument()
    expect(screen.getByText('Set a scheduled time.')).toBeInTheDocument()
    expect(screen.getByLabelText('Scene number')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(sceneHeadings()).toHaveLength(6)
  })

  it('rejects a duplicate scene number', async () => {
    const user = userEvent.setup()
    renderApp('scenes')
    await user.click(screen.getByRole('button', { name: 'Add scene' }))
    await fillScene(user, { number: '3', description: 'Duplicate', time: '09:00' })
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add scene' }))
    expect(screen.getByText(/Scene 3 already exists/)).toBeInTheDocument()
  })

  it('asks for confirmation before deleting, and cancelling keeps the scene', async () => {
    const user = userEvent.setup()
    renderApp('scenes')
    await user.click(screen.getByRole('button', { name: 'Delete scene 11' }))
    const dialog = screen.getByRole('dialog', { name: 'Delete scene 11?' })
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(sceneHeadings()).toContain('Scene 11')

    await user.click(screen.getByRole('button', { name: 'Delete scene 11' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete scene' }))
    expect(sceneHeadings()).not.toContain('Scene 11')
    expect(stored().scenes.some((s) => s.number === '11')).toBe(false)
  })

  it('closes the dialog with Escape', async () => {
    const user = userEvent.setup()
    renderApp('scenes')
    await user.click(screen.getByRole('button', { name: 'Add scene' }))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows an empty state after the last scene is deleted', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...createDemoData(), scenes: [{ id: 's1', number: '1', description: 'Only', time: '08:00' }] }),
    )
    renderApp('scenes')
    await user.click(screen.getByRole('button', { name: 'Delete scene 1' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete scene' }))
    expect(screen.getByText('No scenes scheduled')).toBeInTheDocument()
  })

  it('imports scenes from a pasted plain-text scene list in chronological order', async () => {
    const user = userEvent.setup()
    renderApp('scenes')
    await user.click(screen.getByRole('button', { name: 'Paste scene list' }))
    const textarea = screen.getByLabelText('Plain-text scenes')
    await user.type(
      textarea,
      '07:15 - Scene 7 - EXT - DAY - Crew rehearses the opening move.\n1:00 PM | Scene 16 | INT | NIGHT | Harbour inspection',
    )
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Import 2 scenes' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByText('2 scenes imported')).toBeInTheDocument()
    expect(sceneHeadings()).toEqual(['Scene 3', 'Scene 7', 'Scene 11', 'Scene 15', 'Scene 16', 'Scene 18', 'Scene 22', 'Scene 24'])
    expect(stored().scenes.find((s) => s.number === '16')).toMatchObject({ time: '13:00', setting: 'INT', dayNight: 'NIGHT' })
  })
})

describe('Cast', () => {
  it('lists cast by call time', () => {
    renderApp('cast')
    expect(castNames()).toEqual(['Nimisha Nair', 'Ananya Menon', 'Roshan Thomas', 'Varghese Mathew'])
  })

  it('creates a cast member in the right position', async () => {
    const user = userEvent.setup()
    renderApp('cast')
    await user.click(screen.getByRole('button', { name: 'Add cast member' }))
    await user.type(screen.getByLabelText('Actor name'), 'Karthik Pillai')
    await user.type(screen.getByLabelText('Character name'), 'Harbour Inspector')
    await user.type(screen.getByLabelText('Call time'), '06:00')
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add cast member' }))

    expect(castNames()).toEqual(['Nimisha Nair', 'Karthik Pillai', 'Ananya Menon', 'Roshan Thomas', 'Varghese Mathew'])
    expect(stored().cast.find((m) => m.actor === 'Karthik Pillai')).toMatchObject({ character: 'Harbour Inspector', callTime: '06:00' })
  })

  it('edits a cast member', async () => {
    const user = userEvent.setup()
    renderApp('cast')
    await user.click(screen.getByRole('button', { name: 'Edit Varghese Mathew' }))
    await user.clear(screen.getByLabelText('Call time'))
    await user.type(screen.getByLabelText('Call time'), '05:00')
    await user.click(screen.getByRole('button', { name: 'Save cast member' }))
    expect(castNames()[0]).toBe('Varghese Mathew')
  })

  it('validates required fields', async () => {
    const user = userEvent.setup()
    renderApp('cast')
    await user.click(screen.getByRole('button', { name: 'Add cast member' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add cast member' }))
    expect(screen.getByText('Enter the actor’s name.')).toBeInTheDocument()
    expect(screen.getByText('Enter the character’s name.')).toBeInTheDocument()
    expect(screen.getByText('Set a call time.')).toBeInTheDocument()
  })

  it('deletes a cast member after confirmation', async () => {
    const user = userEvent.setup()
    renderApp('cast')
    await user.click(screen.getByRole('button', { name: 'Delete Ananya Menon' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete cast member' }))
    expect(castNames()).not.toContain('Ananya Menon')
    expect(stored().cast).toHaveLength(3)
  })
})

describe('Persistence', () => {
  it('restores edits after a refresh (remount)', async () => {
    const user = userEvent.setup()
    const first = renderApp('details')
    const name = screen.getByLabelText('Production name')
    await user.clear(name)
    await user.type(name, 'Night Ferry')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Shoot details saved')).toBeInTheDocument()
    first.unmount()

    renderApp('overview')
    expect(screen.getByRole('heading', { level: 1, name: 'Night Ferry' })).toBeInTheDocument()
  })

  it('recovers safely from corrupted storage', () => {
    window.localStorage.setItem(STORAGE_KEY, 'definitely not json')
    renderApp('overview')
    expect(screen.getByRole('heading', { level: 1, name: 'Malabar Tides' })).toBeInTheDocument()
  })

  it('validates shoot details before saving', async () => {
    const user = userEvent.setup()
    renderApp('details')
    await user.clear(screen.getByLabelText('Production name'))
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(screen.getByText('Enter the production name.')).toBeInTheDocument()
    expect(stored().shoot.productionName).toBe('Malabar Tides')
  })

  it('resets to demo data only after confirmation', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...createDemoData(), shoot: { ...createDemoData().shoot, productionName: 'Mine' } }),
    )
    renderApp('details')
    await user.click(screen.getByRole('button', { name: 'Reset to demo data' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }))
    expect(stored().shoot.productionName).toBe('Mine')

    await user.click(screen.getByRole('button', { name: 'Reset to demo data' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Reset data' }))
    await waitFor(() => expect(stored().shoot.productionName).toBe('Malabar Tides'))
  })
})

describe('Call sheet', () => {
  it('renders every section in chronological order', () => {
    renderApp('callsheet')
    const sheet = screen.getByRole('article', { name: /call sheet for malabar tides/i })
    expect(within(sheet).getByRole('heading', { level: 1, name: 'Malabar Tides' })).toBeInTheDocument()
    expect(within(sheet).getByText('General crew call')).toBeInTheDocument()
    expect(within(sheet).getByText('6:00 AM')).toBeInTheDocument()
    expect(within(sheet).getByText(/Fort Kochi Fishing Harbour/)).toBeInTheDocument()
    expect(within(sheet).getByRole('heading', { name: 'Scene schedule' })).toBeInTheDocument()
    expect(within(sheet).getByRole('heading', { name: 'Cast' })).toBeInTheDocument()
    expect(within(sheet).getByRole('heading', { name: 'Production notes' })).toBeInTheDocument()

    const [sceneList, castList] = within(sheet).getAllByRole('list')
    const sceneTimes = within(sceneList).getAllByRole('listitem').map((li) => li.querySelector('time').textContent)
    expect(sceneTimes).toEqual(['6:30 AM', '8:15 AM', '11:00 AM', '3:30 PM', '5:45 PM', '7:00 PM'])
    const castTimes = within(castList).getAllByRole('listitem').map((li) => li.querySelector('time').textContent)
    expect(castTimes).toEqual(['5:45 AM', '6:30 AM', '7:30 AM', '10:00 AM'])
  })

  it('omits the notes section when there are none', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...createDemoData(), shoot: { ...createDemoData().shoot, notes: '' } }),
    )
    renderApp('callsheet')
    expect(screen.queryByRole('heading', { name: 'Production notes' })).not.toBeInTheDocument()
  })

  it('opens the share dialog with a link that decodes back to the call sheet', async () => {
    const user = userEvent.setup()
    renderApp('callsheet')
    await user.click(screen.getByRole('button', { name: 'Share' }))
    const input = screen.getByLabelText('Link')
    expect(input.value).toContain('#/shared/')
    const payload = input.value.split('#/shared/')[1]
    const decoded = decodeShareData(payload)
    expect(decoded.shoot.productionName).toBe('Malabar Tides')
    expect(decoded.scenes).toHaveLength(6)
    expect(decoded.cast).toHaveLength(4)
  })

  it('calls window.print from the Print button', async () => {
    const user = userEvent.setup()
    const original = window.print
    let printed = 0
    window.print = () => { printed += 1 }
    renderApp('callsheet')
    await user.click(screen.getByRole('button', { name: 'Print' }))
    window.print = original
    expect(printed).toBe(1)
  })
})

describe('Shared call sheet', () => {
  it('renders a shared link without touching stored data', () => {
    const data = createDemoData()
    data.shoot.productionName = 'Shared Film'
    renderApp(`#/shared/${encodeShareData(data)}`)
    expect(screen.getByRole('heading', { level: 1, name: 'Shared Film' })).toBeInTheDocument()
    expect(screen.getByText(/this is a snapshot/i)).toBeInTheDocument()
    expect(stored().shoot.productionName).toBe('Malabar Tides')
  })

  it('shows a clear error for a damaged link', () => {
    renderApp('#/shared/%%%broken')
    expect(screen.getByText('This link can’t be opened')).toBeInTheDocument()
  })

  it('saves a shared sheet into the browser only after confirmation', async () => {
    const user = userEvent.setup()
    const data = createDemoData()
    data.shoot.productionName = 'Imported Film'
    renderApp(`#/shared/${encodeShareData(data)}`)
    await user.click(screen.getByRole('button', { name: 'Save to this browser' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Replace and save' }))
    await waitFor(() => expect(stored().shoot.productionName).toBe('Imported Film'))
  })
})

describe('Overview and navigation', () => {
  it('shows production facts and quick access to the call sheet', () => {
    renderApp('overview')
    expect(screen.getByRole('heading', { level: 1, name: 'Malabar Tides' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /open call sheet/i })).toHaveAttribute('href', '#/callsheet')
    expect(screen.getByText('First scene of the day')).toBeInTheDocument()
    expect(screen.getByText('Dawn arrival: the trawler pulls into the harbour.')).toBeInTheDocument()
  })

  it('opens and closes the mobile menu', async () => {
    const user = userEvent.setup()
    renderApp('overview')
    const toggle = screen.getByRole('button', { name: 'Open menu' })
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('displays the Pauly Jr. Pictures logo and branding in the header and call sheet', () => {
    renderApp('callsheet')
    const homeLink = screen.getByRole('link', { name: /pauly jr\. pictures/i })
    expect(within(homeLink).getByRole('img', { name: 'Pauly Jr. Pictures' })).toBeInTheDocument()
    const sheet = screen.getByRole('article', { name: /call sheet for malabar tides/i })
    expect(within(sheet).getByRole('img', { name: 'Pauly Jr. Pictures' })).toBeInTheDocument()
  })

  it('plays the Pauly Jr. Pictures intro splash cleanly without overlay controls and fades out on end', async () => {
    const onComplete = vi.fn()
    render(<IntroSplash onComplete={onComplete} />)

    const dialog = screen.getByRole('dialog', { name: /pauly jr\. pictures studio intro/i })
    expect(dialog).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()

    const video = dialog.querySelector('video')
    expect(video).toBeInTheDocument()
    fireEvent.ended(video)
    await waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1))
  })

  it('narrows and expands the floating sidebar via its toggle button', async () => {
    const user = userEvent.setup()
    renderApp('overview')

    const collapseBtn = screen.getByRole('button', { name: 'Collapse sidebar' })
    const sidebar = screen.getByLabelText('Sidebar')
    expect(sidebar.className).toContain('w-60')

    await user.click(collapseBtn)
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
    expect(sidebar.className).toContain('w-[76px]')
    expect(screen.getByRole('link', { name: 'Call Sheet' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Expand sidebar' }))
    expect(sidebar.className).toContain('w-60')
  })
})
