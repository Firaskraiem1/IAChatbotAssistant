import { Component } from '@angular/core';

@Component({
    standalone: true,
    selector: 'app-footer',
    template: `<div class="layout-footer">
       ChatbotAssistant by
        <a href="/pages/chat" target="_blank" rel="noopener noreferrer" class="text-primary font-bold hover:underline"> Builderz</a>
    </div>`
})
export class AppFooter {}
