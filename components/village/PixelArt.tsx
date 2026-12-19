const stars = Array.from({ length: 132 }, (_, i) => [
  (i * 73 + i * i * 19) % 798, (i * 29 + i * i * 7) % 368, i % 9 === 0 ? 4 : i % 3 === 0 ? 2 : 1,
])

function Pine({ x, y, scale = 1, lit = false, distant = false }: { x: number; y: number; scale?: number; lit?: boolean; distant?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path fill={distant ? '#273d38' : '#224039'} d="M-4 0H5V10H12V21H19V32H25V43H19V47H32V60H27V64H40V78H8V86H-7V78H-39V66H-30V56H-24V48H-20V39H-15V30H-11V20H-7V10H-4Z"/>
    {!distant && <>
      <path fill="#315f4e" d="M0 4H5V14H10V24H16V32H6V38H23V46H13V52H29V61H22V66H37V74H-27V69H-18V61H-24V56H-13V48H-18V43H-9V32H-13V28H-7V18H-4V9H0Z"/>
      <path fill="#4a7b63" d="M-4 10H1V20H7V25H-8V32H-1V37H12V42H-17V48H-9V54H19V59H-27V65H-13V69H24V74H-33V69H-28V62H-22V54H-17V45H-11V35H-8V24H-5Z"/>
      <path fill="#8aa99c" d="M0 6H4V17H9V22H5V19H-5V16H0ZM-8 29H-4V34H8V38H-12V35H-8ZM-16 46H-9V50H2V54H-20V50H-16ZM-25 63H-15V67H-3V70H-30V67H-25Z"/>
      {lit && <>
        <g className="festive">
        <path fill="#f6d68e" d="M-3 -10H3V-4H9V2H3V8H-3V2H-9V-4H-3Z"/>
        {[[-8,29,'#e86a68'],[9,34,'#f5d396'],[-13,48,'#95d9ab'],[0,51,'#e96d6b'],[19,49,'#f5d396'],[-24,66,'#e96d6b'],[-8,69,'#f5d396'],[10,66,'#95d9ab'],[28,69,'#e96d6b']].map(([a,b,c]) => <rect key={`${a}-${b}`} x={a} y={b} width="4" height="4" fill={String(c)}/>)}
        </g>
      </>}
    </>}
  </g>
}

function Cabin({ x, y, scale = 1, main = false }: { x: number; y: number; scale?: number; main?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M120 17H142V52H120Z" fill="#414849"/><path d="M116 15H145V22H116Z" fill="#b1c4c3"/>
    <path d="M17 73H147V144H17Z" fill={main ? '#5a5350' : '#394844'}/>
    <path d="M147 75H177V144H147Z" fill="#2b3834"/>
    <path d="M14 85H147M14 95H147M14 105H147M14 115H147M14 125H147M14 135H147" stroke="#454941" strokeWidth="2"/>
    <path d="M-8 77H1V66H11V56H22V45H33V35H44V24H55V14H66V4H77V-4H88V4H100V14H111V24H122V34H133V45H144V55H155V65H166V76H179V87H124V80H114V70H103V60H93V51H82V42H73V52H62V62H51V72H41V82H-8Z" fill="#343f3e"/>
    <path d="M-10 72H0V62H10V52H21V42H32V32H43V22H54V12H65V2H76V-8H89V1H100V11H111V21H122V31H133V41H144V51H155V61H166V71H179V80H163V75H152V65H141V55H130V45H119V35H108V25H97V16H86V7H79V14H69V24H58V34H47V44H36V54H25V64H14V74H3V81H-10Z" fill="#bdceca"/>
    <path d="M-8 73H0V63H11V53H22V43H32V33H43V23H54V13H65V3H76V-7H89V0H80V8H70V18H59V28H48V38H37V48H26V58H15V68H4V76H-8Z" fill="#eff1e7"/>
    <path d="M15 134H177V144H184V149H10V144H15Z" fill="#8eaaa5"/>
    {[33,104].map(a => <g key={a} transform={`translate(${a} 92)`}><path fill="#26312e" d="M0 0H29V29H0Z"/><path fill="#ffbd74" d="M4 4H13V13H4ZM16 4H25V13H16ZM4 16H13V25H4ZM16 16H25V25H16Z"/><path fill="#fff0a4" d="M4 4H13V7H4ZM16 4H25V7H16Z"/><path fill="#bdceca" d="M-2 28H31V32H-2Z"/></g>)}
    <path fill="#31423a" d="M69 109H91V143H69Z"/><path fill="#657169" d="M73 112H88V142H73Z"/><path fill="#ffe79c" d="M82 128H86V132H82Z"/>
    <path fill="#ffcc82" d="M75 61H87V73H75Z"/><path stroke="#394a43" d="M81 61V73M75 67H87"/>
    {main && <g className="festive"><path d="M0 83H18V87H40V90H60V91H83V90H105V87H126V84H145" fill="none" stroke="#283a33" strokeWidth="2"/>
      {['#e96768','#8ed2a2','#ebca84','#b3e7c7','#e96768','#8ed2a2','#ebca84','#b3e7c7','#e96768','#8ed2a2'].map((c,i) => <rect key={i} x={4+i*15} y={84+Math.round(Math.sin(i / 9 * Math.PI)*8)} width="4" height="5" fill={c}/>)}</g>}
  </g>
}

export function Village({ gate = false, panoramic = false }: { gate?: boolean; panoramic?: boolean }) {
  const moon = panoramic ? 'translate(214 90) scale(.74)' : undefined
  return <svg aria-hidden="true" viewBox={panoramic ? '0 60 800 420' : '0 0 800 500'} className="h-full w-full" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#152622"/><stop offset="1" stopColor="#324c44"/></linearGradient>
      <radialGradient id="moonGlow"><stop stopColor="#b3e7c7" stopOpacity=".22"/><stop offset="1" stopColor="#b3e7c7" stopOpacity="0"/></radialGradient>
      <linearGradient id="polar-light" x2="0" y2="1">
        <stop stopColor="#729a8a" stopOpacity="0"/><stop offset=".74" stopColor="#689d82" stopOpacity=".35"/><stop offset="1" stopColor="#80de9e" stopOpacity=".85"/>
      </linearGradient>
      <pattern id="terrain" width="93" height="43" patternUnits="userSpaceOnUse"><path d="M4 16H17V18H11V20H4ZM54 4H64V6H54ZM38 33H57V36H38ZM76 24H81V26H76Z" fill="#c4d2c9" opacity=".43"/></pattern>
    </defs>
    <path fill="url(#sky)" d="M0 0H800V500H0Z"/>
    <g className="aurora" fill="url(#polar-light)">
      {Array.from({length: 155}, (_,i) => {
        const y = Math.round((164 + 38*Math.sin(i*.061) + 14*Math.sin(i*.138))/4)*4
        return <rect key={i} x={240+i*4} y={y-142} height="142" width="4" opacity={.22+(i*13%17)/60}/>
      })}
    </g>
    <circle transform={moon} cx="585" cy="122" r="115" fill="url(#moonGlow)" shapeRendering="auto"/>
    {[[342,95],[465,61],[523,164],[681,86],[750,152],[417,192],[639,205]].map(([x,y],i)=>
      <path key={x} className="glint" style={{animationDelay:`-${i*.67}s`}} transform={`translate(${x} ${y})`} fill="#e9f1e4" d="M-1 -7H1V-2H3V-1H6V1H3V2H1V7H-1V2H-3V1H-6V-1H-3V-2H-1Z"/>)}
    <g className="meteor" opacity="0" fill="#d8e7d7">
      {Array.from({length:14},(_,i)=><rect key={i} x={654+i*6} y={38-i*3} width="7" height={i?2:5} opacity={1-i/14}/>)}
    </g>
    {stars.map(([x,y,s],i) => <rect key={i} x={x} y={y} width={s} height={s} fill={i%8===0 ? '#d9e8df' : '#829e93'} opacity={i%4===0 ? .8 : .43}/>)}
    <g transform={moon}>
    <path fill="#d9e9e1" d="M566 73H598V79H610V87H619V99H625V133H619V146H610V155H598V161H565V155H552V147H543V134H537V100H543V88H552V79H566Z"/>
    <path fill="#b0c8bf" d="M552 91H563V99H555V111H545V130H551V143H564V151H580V161H565V155H552V147H543V134H537V100H543V88H552ZM590 90H600V96H607V105H598V100H590ZM592 133H604V144H592ZM565 121H575V129H565Z"/>
    </g>
    <path fill="#263e38" d="M0 331H41V312H78V280H109V251H128V226H151V245H177V265H198V290H224V309H256V318H280V301H310V278H335V250H364V234H386V263H411V286H447V306H476V281H500V252H524V219H551V243H580V268H611V289H639V270H666V243H689V213H706V193H724V218H741V237H763V265H785V280H800V460H0Z"/>
    <path fill="#435b52" d="M79 280H110V251H129V227H151V245H176V264H153V253H144V245H139V257H122V271H109V287H79ZM310 279H336V250H364V234H386V263H374V252H365V259H348V274H333V286H310ZM666 244H690V213H707V193H724V218H741V237H763V265H748V249H730V230H717V211H711V226H702V240H688V251H666Z"/>
    {Array.from({length: 19}, (_,i) => <Pine key={i} x={i*47-15} y={279+(i*37)%47} scale={.49+(i%4)*.12} distant />)}
    <path fill="#58736b" d="M0 382H51V375H111V366H196V373H247V363H319V354H392V360H457V350H519V357H600V344H687V354H746V349H800V500H0Z"/>
    <path fill="#78948b" d="M0 421H66V410H149V404H214V397H298V408H358V398H429V391H495V383H574V374H650V382H724V369H800V500H0Z"/>
    <path fill="#95afa8" d="M0 453H90V447H160V437H235V431H295V424H370V428H431V416H507V412H559V419H635V410H692V401H752V394H800V500H0Z"/>
    <path fill="url(#terrain)" d="M0 420H800V500H0Z"/>
    <path fill="#bfcec5" d="M551 384H580V394H566V404H545V417H514V433H492V448H520V463H574V480H624V500H494V485H447V467H426V451H442V437H470V423H496V409H525V395H551Z"/>
    {panoramic ? <><Cabin x={176} y={291} scale={.67}/><Cabin x={65} y={256} scale={.99} main/><Pine x={35} y={266} scale={1.65} lit/></> : <><Cabin x={196} y={308} scale={.57}/><Cabin x={290} y={279} scale={.72}/><Cabin x={611} y={275} scale={.66}/></>}
    <Pine x={253} y={337} scale={.87}/><Pine x={757} y={300} scale={1.45}/><Pine x={792} y={340} scale={1.15}/>
    <g transform={panoramic ? 'translate(48 4)' : undefined}>
    {[0,1,2,3].map(i=><path key={i} className="smoke" style={{animationDelay:`-${i*1.1}s`}} fill="#dce9df" opacity="0" d="M610 267H624V272H610ZM614 263H620V267H614Z"/>)}
    <Pine x={370} y={349} scale={.92}/><Cabin x={461} y={257} scale={1.18} main />
    <Pine x={694} y={304} scale={1.52} lit />
    {[ [658,435,'#b94b4e'],[679,444,'#52816a'],[712,435,'#963f49'],[729,446,'#547b71'] ].map(([x,y,c]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M0 0H17V14H0Z" fill={String(c)}/><path d="M-2 0H19V4H-2ZM7-4H11V14H7Z" fill="#f9cb83"/></g>)}
    </g>
    <path d="M409 369H414V444H409ZM401 367H422V371H401ZM405 348H418V353H405Z" fill="#34463e"/>
    <path d="M404 353H420V366H404Z" fill="#ffda98"/><path d="M408 354H416V365H408Z" fill="#fff0b5"/>
    <Pine x={102} y={367} scale={1.67}/><Pine x={771} y={418} scale={1.35}/>
    {gate && <g transform="translate(449 384)"><path d="M0 5H142V38H0ZM4 38H12V66H4ZM130 38H138V66H130Z" fill="#1b2c26" stroke="#b3e7c7" strokeWidth="2"/><text x="71" y="26" fill="#b3e7c7" textAnchor="middle" fontSize="12" fontFamily="monospace">RESIDENT OFFICE</text></g>}
  </svg>
}

const sprites = [
  ['..aaaa..','.abbbba.','abbbbbba','aaaaaaaa','.cdeedc.','.cddddc.','..cccc..','.ffffff.'],
  ['...aa...','..abba..','.abbbba.','aaaaaaaa','.cdeedc.','.cddddc.','..cccc..','.ffffff.'],
  ['..aaaa..','.abbbba.','abbbbbba','aabbbbaa','.cdeedc.','.cddddc.','..cccc..','.ffffff.'],
]
const colors = [
  ['#376e56','#9ed3ae','#d89778','#f5c6a5','#313c34','#5c9475'],
  ['#86474a','#d98279','#a96a62','#f4bd9d','#42302d','#b5615e'],
  ['#607e85','#a5c6c7','#9b696b','#e5b3a2','#30413e','#779b9f'],
]
export function Avatar({ type = 0, className = 'size-11' }: { type?: number; className?: string }) {
  const style = type % 3
  return <svg aria-hidden="true" viewBox="0 0 10 10" shapeRendering="crispEdges" className={className}>{sprites[style].flatMap((line,y) => Array.from(line, (c,x) => c !== '.' && <rect key={`${x}-${y}`} x={x+1} y={y+1} width="1" height="1" fill={colors[style][c.charCodeAt(0)-97]} />))}</svg>
}

export function Icon({ name, className = 'size-5' }: {name: string; className?: string}) {
  const paths: Record<string,string> = {
    snow:'M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-.9-1-4M20 14l-4 .9 1 4M7 19l1-4-4-1M17 5l-1 4 4 1',
    download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4', user:'M8 4h8v8H8zM5 21v-5h14v5', arrow:'M4 12h15m-6-6 6 6-6 6', back:'M20 12H5m6 6-6-6 6-6',
    trophy:'M8 3h8v8l-2 2h-4l-2-2V3ZM8 5H4v4l2 2h2m8-6h4v4l-2 2h-2m-4 2v6m-5 1h10', plus:'M5 12h14m-7-7v14',
    shield:'M12 3l8 3v7l-3 4-5 4-5-4-3-4V6l8-3Zm-3 9 2 2 5-5', search:'M4 4h11v11H4zM15 15l5 5', browser:'M3 5h18v14H3zM3 9h18M6 7h1m2 0h1',
    refresh:'M19 8A8 8 0 0 0 5 7L3 11m0-6v6h6m-4 5a8 8 0 0 0 14 1l2-4m0 6v-6h-6', power:'M12 2v10M7 5a8 8 0 1 0 10 0', folder:'M3 6h7l2 3h9v10H3Z',
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className}><path d={paths[name] ?? paths.snow}/></svg>
}
