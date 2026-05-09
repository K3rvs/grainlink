export interface MyListMovie {
  id: string;
  title: string;
  year: number;
  rating: number;
  duration: string;
  thumbnail: string;
  youtubeTrailerId: string;
}

export interface MyListJson {
  movies: MyListMovie[];
}
