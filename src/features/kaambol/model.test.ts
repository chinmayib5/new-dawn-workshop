import { describe, it, expect } from 'vitest';
import { earnings, totals, parseVoice, type Profile, type Work } from './model';
const profile:Profile={name:'Ramesh',language:'English',trade:'Construction worker',workplace:'Sharma Construction',wage:800};
const work:Work={id:'test',date:'2026-11-29',workplace:'Sharma Construction',hours:8,wage:800,overtime:2,overtimeRate:100};
describe('Wages and payments',()=>{
 it('adds two overtime hours at ₹100 to an ₹800 daily wage',()=>{expect(earnings(work)).toBe(1000);});
 it('subtracts payments and advances from earnings',()=>{expect(totals({work:[work],payments:[{id:'payment',date:'2026-11-29',workplace:'Sharma Construction',type:'payment',amount:500},{id:'advance',date:'2026-11-29',workplace:'Sharma Construction',type:'advance',amount:200}]})).toEqual({earned:1000,received:700,pending:300});});
 it('keeps an overpayment as an advance balance',()=>{expect(totals({work:[work],payments:[{id:'payment',date:'2026-11-29',workplace:'Sharma Construction',type:'advance',amount:1200}]}).pending).toBe(-200);});
 it('rounds overtime wages to paise',()=>{expect(earnings({...work,wage:800.25,overtime:1.5,overtimeRate:100.25})).toBe(950.63);});
});
describe('Voice extraction',()=>{
 it('extracts spoken work hours and rupee wages',()=>{const draft=parseVoice('I worked 8 hours at Sharma Construction and earned 800 rupees today.',profile);expect(draft).toMatchObject({kind:'work',hours:8,wage:800,workplace:'Sharma Construction'});});
 it('extracts number words',()=>{expect(parseVoice('I worked eight hours and earned eight hundred rupees',profile)).toMatchObject({hours:8,wage:800});});
 it('extracts overtime and its hourly rate',()=>{expect(parseVoice('I worked 8 hours and earned 800 rupees with 2 hours overtime at 150 rupees',profile)).toMatchObject({overtime:2,overtimeRate:150});});
 it('extracts a payment',()=>{expect(parseVoice('I received 2000 rupees today',profile)).toMatchObject({kind:'payment',amount:2000});});
 it('extracts an advance',()=>{expect(parseVoice('I received an advance of five hundred rupees',profile)).toMatchObject({kind:'advance',amount:500});});
 it('rejects unrelated speech and payments without amounts',()=>{expect(parseVoice('hello there',profile)).toBeNull();expect(parseVoice('I received a payment',profile)).toBeNull();});
});
