import { createFileRoute } from '@tanstack/react-router';
import { WorkPage } from '@/features/kaambol/pages';
export const Route = createFileRoute('/work')({head:()=>({meta:[{title:'My Work — KaamBol'},{name:'description',content:'Your daily work history, working hours, wages and overtime, all in one place.'},{property:'og:title',content:'My Work — KaamBol'},{property:'og:description',content:'Your daily work history, working hours, wages and overtime, all in one place.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:WorkPage});
