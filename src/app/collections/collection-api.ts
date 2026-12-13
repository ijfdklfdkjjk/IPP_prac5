import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Collection } from './collection';

@Injectable({
  providedIn: 'root',
})
export class CollectionApi {
  private readonly apiUrl = '/v1/collections';

  constructor(private readonly http: HttpClient) {}

  // Получение списка всех коллекций
  getCollections(): Promise<Collection[]> {
    return firstValueFrom(this.http.get<Collection[]>(this.apiUrl));
  }

  // Создание новой коллекции
  createCollection(newCollection: Collection): Promise<Collection> {
    return firstValueFrom(this.http.post<Collection>(this.apiUrl, newCollection));
  }

  // Обновление коллекции по id
  updateCollection(putCollection: Collection): Promise<Collection> {
    const putUrl = `${this.apiUrl}/${putCollection._id}`;
    return firstValueFrom(this.http.put<Collection>(putUrl, putCollection));
  }

  // Удаление коллекции по id
  deleteCollection(delCollectionId: string): Promise<{ _id: string }> {
    return firstValueFrom(this.http.delete<{ _id: string }>(`${this.apiUrl}/${delCollectionId}`));
  }
}
