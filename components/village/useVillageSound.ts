import { useEffect, useRef, useState } from 'react'

// The village BGM is the audio supplied in yapp-17/bgm.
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
  const bgm = new Audio('/Tines_of_December.mp3')
  bgm.loop = true
  bgm.preload = 'auto'
  bgm.defaultPlaybackRate = .84
  bgm.playbackRate = .84
  bgm.preservesPitch = true
  bgm.volume = .32
  bgm.hidden = true
  bgm.setAttribute('aria-hidden','true')
  document.body.appendChild(bgm)
  const ctx = window.AudioContext ? new AudioContext() : null
  if (ctx) {
    // Keep the original MP3 intact. Smooth sharp upper notes and level peaks
    // in real time, then set the background track's listening volume.
    const smooth = ctx.createBiquadFilter()
    smooth.type = 'highshelf'
    smooth.frequency.value = 4000
    smooth.gain.value = -3.5
    const compressor = ctx.createDynamicsCompressor()
    compressor.threshold.value = -24
    compressor.knee.value = 20
    compressor.ratio.value = 4
    compressor.attack.value = .008
    compressor.release.value = .42
    const musicVolume = ctx.createGain()
    musicVolume.gain.value = .4
    smooth.connect(compressor).connect(musicVolume).connect(ctx.destination)
    try {
      ctx.createMediaElementSource(bgm).connect(smooth)
      bgm.volume = 1
    } catch { /* direct media playback remains available as a fallback */ }
  }

  function note(key:number, at:number, length:number, volume:number, wave:OscillatorType) {
    if (!ctx || ctx.state === 'closed') return
    const source = ctx.createOscillator()
    const envelope = ctx.createGain()
    source.type = wave
    source.frequency.value = 440 * 2 ** ((key-69)/12)
    envelope.gain.setValueAtTime(0,at)
    envelope.gain.linearRampToValueAtTime(volume,at+.025)
    envelope.gain.exponentialRampToValueAtTime(.0001,at+length)
    source.connect(envelope).connect(ctx.destination)
    source.start(at)
    source.stop(at+length)
  }

  return {
    resume() {
      if (document.hidden) return
      if (bgm.paused) void bgm.play().catch(()=>{ /* retry on the next user interaction */ })
      if (ctx && ctx.state === 'suspended') void ctx.resume().catch(()=>{})
    },
    pause() {
      bgm.pause()
      if (ctx?.state === 'running') void ctx.suspend().catch(()=>{})
    },
    play(cue:Cue) {
      if (!ctx || ctx.state === 'closed') return
      cues[cue].forEach((key,i) => {
        const at = ctx.currentTime + i*.075
        note(key,at,.19,cue==='hover'?.007:.025,'triangle')
        note(key+12,at,.12,cue==='hover'?.001:.0025,'sine')
      })
    },
    stop() {
      bgm.pause()
      bgm.removeAttribute('src')
      bgm.load()
      bgm.remove()
      if (ctx && ctx.state !== 'closed') void ctx.close().catch(()=>{})
    },
  }
}

export default function useVillageSound() {
  const player = useRef<ReturnType<typeof villagePlayer> | null>(null)
  const [enabled,setEnabled] = useState(true)
  useEffect(() => {
    try { setEnabled(localStorage.getItem('xmas-audio') !== 'off') } catch {}
  }, [])
  function start(cue:Cue) {
    const audio = player.current ??= villagePlayer()
    audio.resume()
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
      if (document.hidden) player.current?.pause()
      else player.current?.resume()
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
