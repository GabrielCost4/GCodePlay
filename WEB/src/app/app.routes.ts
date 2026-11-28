import { Routes } from '@angular/router';
export const routes:Routes=[
 {path:'',loadComponent:()=>import('./features/welcome/welcome').then(m=>m.Welcome),title:'Bem-vindo | Dev Console'},
 {path:'home',loadComponent:()=>import('./features/console-home/home').then(m=>m.Home),title:'Home | Dev Console'},
 ...['projects/:slug','about','technologies','experience','education','contact','resume'].map(path=>({path,loadComponent:()=>import('./features/content/content').then(m=>m.Content)})),
 {path:'**',loadComponent:()=>import('./features/content/content').then(m=>m.Content),title:'Não encontrado | Dev Console'}
];
