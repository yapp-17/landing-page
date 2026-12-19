import { useEffect, useRef, useState } from 'react'

// Eight eighth-notes per bar. Zero leaves room for the previous bell to decay.
const chords = [
  [38, 57, 62, 66, 69], [33, 57, 61, 64, 71],
  [35, 54, 59, 62, 69], [31, 55, 59, 62, 66],
  [40, 55, 59, 62, 66], [35, 54, 59, 62, 66],
  [31, 55, 59, 62, 69], [33, 57, 62, 64, 71],
]
const melody = [
  [78,0,81,0,76,0,74,0], [73,0,0,0,71,73,76,0],
  [74,0,78,0,81,0,83,0], [78,0,0,0,74,0,0,0],
  [71,0,74,76,0,0,78,0], [74,0,0,0,71,0,69,0],
  [67,0,71,0,74,0,76,0], [73,0,0,0,0,0,0,0],
]
const cues = {
  enter: [62,69,74,78,81],
  download: [74,78,81,86],
  resident: [69,74,78],
  select: [74,81],
  close: [76,71],
  hover: [83],
}
type Cue = keyof typeof cues

function villagePlayer() {
  const ctx = new AudioContext()
  const eighth = 60 / 88 / 2
  let step = 0
  let next = ctx.currentTime + .45
  function note(key:number, at:number, length:number, volume:number, wave:OscillatorType) {
    const source = ctx.createOscillator()
    const envelope = ctx.createGain()
    source.type = wave
    source.frequency.value = 440 * 2 ** ((key-69)/12)
    envelope.gain.setValueAtTime(0,at)
    envelope.gain.linearRampToValueAtTime(volume,at+.012)
    envelope.gain.exponentialRampToValueAtTime(.0001,at+length)
    source.connect(envelope).connect(ctx.destination)
    source.start(at)
    source.stop(at+length)
  }
  function schedule() {
    if (ctx.state !== 'running') return
    next = Math.max(next,ctx.currentTime)
    while (next < ctx.currentTime + .24) {
      const bar = Math.floor(step/8)
      const beat = step%8
      const chord = chords[bar%8]
      const lead = melody[bar%8][beat]
      if (beat === 0 || beat === 4) note(chord[0],next,1.8,.052,'triangle')
      note(chord[[1,2,3,4,3,2,4,2][beat]],next,.55,.009,'square')
      if (lead) {
        note(lead,next,1.35,.055,'sine')
        note(lead+12,next,.38,.012,'triangle')
        note(lead,next+eighth*1.5,.8,.012,'sine')
      }
      if (bar >= 8 && beat%2) note(chord[beat%4]+12,next,.45,.014,'triangle')
      next += eighth
      step = (step+1)%128
    }
  }
  const timer = window.setInterval(schedule,100)
  return {
    ctx,
    play(cue:Cue) {
      cues[cue].forEach((key,i) => {
        const at = ctx.currentTime + i*.067
        note(key,at,.16,cue==='hover'?.018:.065,'triangle')
        note(key+12,at,.09,cue==='hover'?.003:.009,'square')
      })
    },
    stop() { clearInterval(timer); void ctx.close() },
  }
}

export default function useVillageSound() {
  const player = useRef<ReturnType<typeof villagePlayer> | null>(null)
  const [enabled,setEnabled] = useState(true)
  useEffect(() => {
    try { setEnabled(localStorage.getItem('xmas-audio') !== 'off') } catch {}
  }, [])
  function start(cue:Cue) {
    if (!window.AudioContext) return
    const audio = player.current ??= villagePlayer()
    if (audio.ctx.state !== 'running') void audio.ctx.resume()
    audio.play(cue)
  }
  function toggle() {
    if (enabled) {
      player.current?.stop()
      player.current = null
    } else start('enter')
    setEnabled(!enabled)
    try { localStorage.setItem('xmas-audio',enabled?'off':'on') } catch { /* session only */ }
  }
  useEffect(() => {
    function visibility() {
      const ctx = player.current?.ctx
      if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume())
    }
    document.addEventListener('visibilitychange',visibility)
    return () => {
      document.removeEventListener('visibilitychange',visibility)
      player.current?.stop()
      player.current = null
    }
  },[])
  function interact(e:React.MouseEvent) {
    if (!enabled || !(e.target instanceof Element)) return
    const item = e.target.closest('a,button,summary')
    if (item?.hasAttribute('data-sound-toggle')) return
    if (!item) {
      if (!player.current) start('enter')
      return
    }
    if (item.closest('.intro')) start('enter')
    else if (item.matches('[href="#download"],[download]')) start('download')
    else if (item.matches('[href="#notebook"]')) start('resident')
    else start(item.matches('details[open] summary, [href="#"]')?'close':'select')
  }
  return {enabled,toggle,interact,hover:()=>player.current?.play('hover')}
}
