export type Work = { id: string; date: string; workplace: string; hours: number; wage: number; overtime: number; overtimeRate: number };
export type Payment = { id: string; date: string; amount: number; type: 'payment' | 'advance'; workplace: string };
export type Reminder = { id: string; date: string; amount: number; workplace: string; done: boolean };
export type Profile = { name: string; language: string; trade: string; workplace: string; wage: number };
export type Ledger = { work: Work[]; payments: Payment[]; reminders: Reminder[]; profile: Profile; demo: boolean };
export const money = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n);
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export const dateLabel = (date: string, full = false) => new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: full ? 'long' : 'short', ...(full ? {year: 'numeric'} : {}) });
export const earnings = (w: Work) => Math.round((w.wage + w.overtime * w.overtimeRate) * 100) / 100;
export function totals(data: Pick<Ledger,'work'|'payments'>) { const earned = data.work.reduce((s,w) => s + earnings(w), 0); const received = data.payments.reduce((s,p) => s + p.amount, 0); return {earned, received, pending: Math.round((earned-received)*100)/100}; }
function relativeDate(offset: number) { const d = new Date(); d.setDate(d.getDate()+offset); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
export function seed(): Ledger { return { demo: true, profile: {name:'Ramesh Kumar',language:'English',trade:'Construction worker',workplace:'Sharma Construction',wage:800}, work: Array.from({length: 6}, (_,i) => ({id:`sample-work-${i}`,date:relativeDate(-i-1),workplace:'Sharma Construction',hours:8,wage:800,overtime:i===1 ? 2 : 0,overtimeRate:100})), payments:[{id:'sample-payment-1',date:relativeDate(-2),amount:2000,type:'payment',workplace:'Sharma Construction'},{id:'sample-payment-2',date:relativeDate(-5),amount:1000,type:'advance',workplace:'Sharma Construction'}], reminders:[{id:'sample-reminder',date:relativeDate(2),amount:2000,workplace:'Sharma Construction',done:false}] }; }
export type VoiceDraft = { kind: 'work' | 'payment' | 'advance'; date: string; workplace: string; hours: number; wage: number; overtime: number; overtimeRate: number; amount: number };
const words: Record<string,number> = {zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
function normalizeNumbers(text: string) { return text.replace(/\b(?:(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand)(?:[ -]+(?:and[ -]+)?|\b))+/g, phrase => { let total=0, part=0; for(const word of phrase.trim().split(/[ -]+/)) { if(word==='hundred') part=(part||1)*100; else if(word==='thousand') { total+=(part||1)*1000; part=0; } else part+=words[word]??0; } return `${total+part} `; }).replace(/(\d),(?=\d)/g,'$1'); }
export function parseVoice(raw: string, profile: Profile): VoiceDraft | null {
 const text=normalizeNumbers(raw.toLowerCase());
 const kind = /advance/.test(text) ? 'advance' : /received|paid me|payment|got paid/.test(text) ? 'payment' : 'work';
 const amountMatch = text.match(/(?:₹|rs\.?\s*|rupees\s*)(\d+(?:\.\d+)?)/) ?? text.match(/(\d+(?:\.\d+)?)\s*(?:rupees|rs\b)/) ?? text.match(/(?:received|paid me|payment of|advance of|advance|got paid)\s*(\d+(?:\.\d+)?)/);
 const hoursMatch=text.match(/(?:worked\s*(?:for\s*)?)?(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\b(?!\s*(?:of\s*)?overtime)/);
 const wageMatch=text.match(/(?:wage|daily wage|rate|earned|earn|earning)(?:\s*(?:of|is|was|at))?\s*(?:₹|rs\.?|rupees)?\s*(\d+(?:\.\d+)?)/);
 const otMatch=text.match(/(\d+(?:\.\d+)?)\s*(?:hours?\s*(?:of\s*)?)?overtime/) ?? text.match(/overtime(?:\s*of)?\s*(\d+(?:\.\d+)?)/);
 const rateMatch=text.match(/overtime.*?(?:at|rate)\s*(?:₹|rs\.?|rupees)?\s*(\d+(?:\.\d+)?)/);
 const placeMatch=raw.match(/(?:at|for)\s+([a-zA-Z][a-zA-Z\s]+?)(?=\s+(?:for|and|with|earning|earned|at|today|yesterday)|[.,]|$)/i);
 const amount=Number(amountMatch?.[1]??0); const wage=Number(wageMatch?.[1]??(kind==='work' && amount ? amount : profile.wage));
 if(kind!=='work' && amount<=0) return null;
 if(kind==='work' && !hoursMatch && !wageMatch && !amountMatch && !/work|overtime/.test(text)) return null;
 return {kind,date:/yesterday/.test(text)?relativeDate(-1):today(),workplace:placeMatch?.[1]?.trim()??profile.workplace,hours:Number(hoursMatch?.[1]??8),wage,overtime:Number(otMatch?.[1]??0),overtimeRate:Number(rateMatch?.[1]??profile.wage/8),amount};
}
