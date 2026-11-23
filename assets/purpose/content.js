// Edit text, image paths and project links here. Paths are relative to index.html.
window.PORTFOLIO_CONTENT = {
  heroLine1: "DESIGN", heroLine2: "THAT", heroLine3: "MATTERS",
  role: "Cherry Li · Product & UX Designer",
  intro: "I turn complex systems into products that feel clear and easy to use.",
  heroImage: "assets/purpose/characters/designer-still.webp",
  // Each character plays its action once, then changes before returning to rest.
  heroCharacterLoops: 1,
  heroRhythm: {handoff:500, entry:500, exit:500, holds:[400,300,300], characters:[{speed:0.85, pause:0},{speed:0.85, pause:0},{speed:0.85, pause:0}]},
  heroCharacters: [
    {name:"Designer", sheet:"assets/purpose/characters/designer-sheet.webp", alt:"Long-haired designer looking up as the idea light bulb lights up", order:[2,3], durations:[180,300]},
    {name:"Photographer", sheet:"assets/purpose/characters/camera-sheet.webp", alt:"Long-haired photographer pressing the shutter, then lowering the camera", order:[3,2,4,5], durations:[180,140,220,300]},
    {name:"Tennis", sheet:"assets/purpose/characters/tennis-sheet.webp", alt:"Tennis player with a single ponytail swinging her racket", order:[2,3,4], durations:[160,120,650]}
  ],
  statement: "I connect user needs, business goals, and visual craft. My work ranges from a shipped game launch at Tencent to concepts for music discovery, equipment booking, and everyday spending.",
  portrait: "assets/editorial/portrait.webp",
  about: "Photography taught me to look closer: at a small gesture, a change in light, or a different point of view. In design, that means noticing the details that shape how people understand and use a product.",
  email: "cherryzeqian@gmail.com",
  projects: [
    {name:"TENCENT GAMES", type:"Launch website · Shipped", title:"A clearer path into MapleStory", description:"I designed the homepage UX and UI for MapleStory’s China launch, helping new players explore the game and find the download.", cover:true, image:"assets/tencent/cover-screen.png", alt:"MapleStory portrait poster with the original launch website", href:"tencent/", color:"#e7dff0", fit:"contain"},
    {name:"AMAZON MUSIC", type:"Vibe Sync Challenge · Product strategy", title:"Music discovery through shared moments", description:"A product strategy concept for Amazon Music, exploring how a shared challenge could turn everyday moments into music discovery.", cover:true, image:"assets/vibesync/amazon-phones-transparent.webp", alt:"Amazon Music portrait poster with discovery and Vibe Shelf phone mockups", href:"amazon-music/", color:"#244b50", fit:"contain"},
    {name:"8BIT RENTAL", type:"UX & UI · Booking experience", title:"From finding gear to booking it", description:"A booking experience that helps filmmakers find equipment, build a kit, and move toward a reservation.", cover:true, image:"assets/8bit/cover-phones.png", alt:"8bit Rental portrait poster with a hand-held phone showing equipment discovery", href:"nextbit/", color:"#d0d5c0", fit:"contain"},
    {name:"PENNY", type:"Financial wellbeing · Prototype", title:"A pause before the purchase", description:"A financial wellbeing prototype that helps people reflect on a purchase and connect spending with what matters to them.", cover:true, image:"assets/editorial/penny-budget.webp", alt:"Penny portrait poster with a hand-held phone showing budget management", href:"penny/", color:"#efdcd6", fit:"contain"}
  ]
};
