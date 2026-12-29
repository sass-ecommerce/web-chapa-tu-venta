const CDN =
  "https://d3lidyzkmz1nzy.cloudfront.net/4957d419-a90a-4748-807b-0658c00633f1/products";

/** Productos de adorno para la vitrina del inicio de sesión. */
export const mockShelf = [
  {
    name: "Cartera Totten",
    basePrice: 70,
    photo: `${CDN}/03d16639-693f-4f3e-bc33-e43a0f2e5ab8/1e8357ce-cf43-49ff-aeca-e472345e97af.jpg`,
  },
  {
    name: "Renos con luces",
    basePrice: 40,
    photo: `${CDN}/9c19dbb8-13fc-43d3-a9b5-3047b37c7097/7b54394b-378b-487c-a4c9-a3939382b428.heif`,
  },
  {
    name: "Cartera Georgina",
    basePrice: 65,
    photo: `${CDN}/5723f493-649b-4840-8472-67cf8c8872e8/dc2608ba-22d7-480f-8d94-f362c808b474.jpg`,
  },
  {
    name: "Pareja de patilarga ositos",
    basePrice: 70,
    photo: `${CDN}/2045b49e-35ae-4d36-b961-36687c98f7f2/56be39c4-4145-42d7-94b2-618e6149da96.heif`,
  },
].map(({ name, basePrice, photo }) => ({
  name,
  basePrice,
  images: [{ url: photo, isPrimary: true }],
}));
