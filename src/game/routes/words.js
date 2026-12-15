// Words a leaderboard name may not use, read by the checks in names.js.
// The core comes from the List of Dirty, Naughty, Obscene, and Otherwise Bad
// Words (github.com/LDNOOBW, CC BY 4.0), cut to the obvious English ones,
// with a few hate terms and spellings added.
//
// The lists are stored turned by thirteen letters so the source does not
// read as a wall of slurs. Every letter of an entry may repeat in a name.
const turn = s => s.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97))
const list = s => turn(s.trim()).split(/\s+/)

// Slurs, hate terms and words no ordinary word or name contains: refused
// anywhere in a name, even across spaces. Each was checked against an
// English dictionary and long lists of first names and surnames; the real
// ones that hold an entry are spared below.
export const anywhere = list(`
shpx cuhpx spx avtt snttbg jrgonpx gbjryurnq enturnq wvtnobb genaal furznyr ergneq fcnfgvp fynagrlr
anmv uvgyre xxx fjnfgvxn juvgrcbjre fvrturvy qnexvr cvxrl ovgpu ovngpu juber fyhg phag cbea
jnax onfgneq nffubyr nefrubyr fuvgurnq fuvggl qvpxurnq ohyyfuvg qhzonff wnpxnff pbpxfhpx gbffre
chffl gvggl gvggvrf phzfubg oybjwbo unaqwbo evzwbo ohxxnxr tnatonat tbngfr qvyqb wvmm intvan
crqbcuvy cnrqbcuvy zbyrfg vaprfg ahgfnpx onyyfnpx obyybpx uragnv`)

// Real words and names that hold one of the entries above. At the start of
// a word they are read as a gap, so Scunthorpe and Nazir stay and anything
// added to them is still checked.
export const spared = `
scunthorpe placunt agaporn poorness pornchai pornthip pornthep pornsak pornpan pornpimol swank twank wankel schwank
slutsk slutzk niggard whittler ignazio inazio nazir nazim nazih nazik nazia ashkenazi eskenazi monazi phenazin snazzi`.trim().split(/\s+/)

// Ordinary swear words and short slurs: refused only as a whole name or a
// word of one, so Dickens, Cassandra, Sussex and Fukuoka stay fine.
export const whole = list(`
nff nffrf nefr nany nahf ohgg phz phzf pbpx pbpxf qvpx qvpxf fuvg fuvgf fug gvg gvgf obbo obbof frk
frkl cvff cravf gjng encr encrq encvfg pyvg ubr ubrf snt sntf ubzb qlxr fcvp puvax puvaxf xvxr pbba
tbbx cnxv arteb wnc jbc ornare zvys cevpx fgsh shx shd gubg xlf vfvf nmm chfl snc cbbs fzhg crqb`)
