import { Component, signal } from '@angular/core';
import { CollectionList } from './collections/collection-list/collection-list';

@Component({
  imports: [CollectionList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Portal Market');
}
