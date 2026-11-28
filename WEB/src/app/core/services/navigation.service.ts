import { Injectable, inject } from '@angular/core';
import { Location } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { Meta } from '@angular/platform-browser';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
@Injectable({providedIn:'root'})
export class NavigationService {
 private readonly router=inject(Router);private readonly location=inject(Location);private readonly meta=inject(Meta);private previous='';private current='';
 constructor(){this.router.events.pipe(takeUntilDestroyed()).subscribe(event=>{if(event instanceof NavigationEnd){this.previous=this.current;this.current=event.urlAfterRedirects;if(this.current==='/'||this.current==='/home')this.meta.updateTag({name:'description',content:'Explore projetos e tecnologias em um portfólio com experiência de console.'});}});}
 back(){if(this.previous&&this.previous!=='/')this.location.back();else void this.router.navigateByUrl('/home');}
}
