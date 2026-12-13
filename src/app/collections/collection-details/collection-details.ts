import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Collection } from '../collection';
import { CollectionApi } from '../collection-api';

@Component({
  imports: [FormsModule],
  selector: 'app-collection-details',
  styleUrl: './collection-details.css',
  templateUrl: './collection-details.html',
})
export class CollectionDetails {
  formCollection = signal<Collection | null>(null);
  saving = signal(false);
  errorMessage = signal('');

  @Input()
  set collection(value: Collection | null) {
    this.errorMessage.set('');
    this.formCollection.set(value ? { ...value } : null);
  }

  @Output() created = new EventEmitter<Collection>();
  @Output() updated = new EventEmitter<Collection>();
  @Output() deleted = new EventEmitter<string>();

  constructor(private readonly collectionApi: CollectionApi) {}

  async createCollection(col: Collection): Promise<void> {
    if (!col.name.trim()) {
      this.errorMessage.set('Введите название коллекции.');
      return;
    }
    this.saving.set(true);
    this.errorMessage.set('');
    try {
      const newCol = await this.collectionApi.createCollection(col);
      this.created.emit(newCol);
    } catch {
      this.errorMessage.set('Ошибка при создании коллекции.');
    } finally {
      this.saving.set(false);
    }
  }

  async updateCollection(col: Collection): Promise<void> {
    if (!col._id) return;
    if (!col.name.trim()) {
      this.errorMessage.set('Введите название коллекции.');
      return;
    }
    this.saving.set(true);
    this.errorMessage.set('');
    try {
      const updatedCol = await this.collectionApi.updateCollection(col);
      this.updated.emit(updatedCol);
    } catch {
      this.errorMessage.set('Ошибка при обновлении коллекции.');
    } finally {
      this.saving.set(false);
    }
  }

  async deleteCollection(collectionId?: string): Promise<void> {
    if (!collectionId) return;
    this.saving.set(true);
    this.errorMessage.set('');
    try {
      await this.collectionApi.deleteCollection(collectionId);
      this.deleted.emit(collectionId);
    } catch {
      this.errorMessage.set('Ошибка при удалении коллекции.');
    } finally {
      this.saving.set(false);
    }
  }
}
