export class Collection {
  _id?: string;
  name: string = '';
  short_name: string = '';
  floor_price: number = 0;
  day_volume: number = 0;
  supply: number = 0;
  is_premarket: boolean = false;
  is_new: boolean = false;
  photo_url?: string = '';
  createDate?: string;
}
