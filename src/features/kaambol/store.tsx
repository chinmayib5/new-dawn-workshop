import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { seed, type Ledger } from './model';
import { z } from 'zod';
const nonnegative=z.number().finite().nonnegative();
const schema=z.object({demo:z.boolean(),profile:z.object({name:z.string(),language:z.string(),trade:z.string(),workplace:z.string(),wage:nonnegative}),work:z.array(z.object({id:z.string(),date:z.string(),workplace:z.string(),hours:nonnegative,wage:nonnegative,overtime:nonnegative,overtimeRate:nonnegative})),payments:z.array(z.object({id:z.string(),date:z.string(),amount:nonnegative,type:z.enum(['payment','advance']),workplace:z.string()})),reminders:z.array(z.object({id:z.string(),date:z.string(),amount:nonnegative,workplace:z.string(),done:z.boolean()}))});
const key='kaambol-ledger-v1';
const Context=createContext<{data:Ledger;update:(fn:(data:Ledger)=>Ledger)=>void;ready:boolean}|null>(null);
export function LedgerProvider({children}:{children:ReactNode}) {
 const [data,setData]=useState<Ledger>(()=>seed()); const [ready,setReady]=useState(false);
 useEffect(()=>{try{const stored=localStorage.getItem(key); if(stored) setData(schema.parse(JSON.parse(stored)));}catch{toast.error('Saved records could not be opened. Sample records are shown.');}setReady(true);},[]);
 useEffect(()=>{if(!ready)return;try{localStorage.setItem(key,JSON.stringify(data));}catch{toast.error('Your browser could not save records. Please check your storage settings.');}},[data,ready]);
 return <Context.Provider value={{data,update:fn=>setData(fn),ready}}>{children}</Context.Provider>;
}
export function useLedger(){ const value=useContext(Context); if(!value)throw new Error('LedgerProvider is required'); return value; }
