import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Collection } from '../collection';
import { CollectionApi } from '../collection-api';
import { CollectionDetails } from '../collection-details/collection-details';

@Component({
  imports: [FormsModule, CollectionDetails],
  selector: 'app-collection-list',
  styleUrl: './collection-list.css',
  templateUrl: './collection-list.html',
})
export class CollectionList implements OnInit {
  collections = signal<Collection[]>([]);
  selectedCollection = signal<Collection | null>(null);
  searchQuery = signal('');
  loading = signal(false);
  errorMessage = signal('');

  filteredCollections = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const list = this.collections();
    if (!q) return list;
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.short_name && c.short_name.toLowerCase().includes(q))
    );
  });

  constructor(private readonly collectionApi: CollectionApi) {}

  async ngOnInit(): Promise<void> {
    await this.loadCollections();
  }

  async loadCollections(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set('');
    try {
      const data = await this.collectionApi.getCollections();
      this.collections.set(data);
    } catch {
      this.errorMessage.set('Не удалось загрузить список коллекций с сервера API.');
    } finally {
      this.loading.set(false);
    }
  }

  selectCollection(col: Collection): void {
    this.selectedCollection.set(col);
  }

  createNewCollection(): void {
    const newCol: Collection = {
      name: '',
      short_name: '',
      floor_price: 0,
      day_volume: 0,
      supply: 0,
      is_premarket: false,
      is_new: true,
      photo_url: '',
    };
    this.selectedCollection.set(newCol);
  }

  addCollection(col: Collection): void {
    this.collections.update((list) => [...list, col]);
    this.selectedCollection.set(col);
  }

  updateCollection(col: Collection): void {
    this.collections.update((list) =>
      list.map((item) => (item._id === col._id ? col : item))
    );
    this.selectedCollection.set(col);
  }

  deleteCollection(collectionId: string): void {
    this.collections.update((list) => list.filter((item) => item._id !== collectionId));
    this.selectedCollection.set(null);
  }
}
