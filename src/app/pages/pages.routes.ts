import { Routes } from '@angular/router';
import { Empty } from './empty/empty';
import { ChatComponent } from './chat/chat.component';


export default [

    { path: 'empty', component: Empty },
    { path: 'chat', component: ChatComponent },
    { path: '**', redirectTo: '/notfound' }

] as Routes;
