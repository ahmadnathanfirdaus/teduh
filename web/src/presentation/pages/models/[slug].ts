import { notFound, type LoadContext, type PageMetaBuilder, type PageProps } from "compose-typescript";
import { cars } from "../../../di/container.ts";
import { baseVariant, nextCar } from "../../../domain/cars/car.ts";
import { getString, stringResource } from "../../../resources/strings.ts";
import { CarData } from "../../models/car-data.ts";
import { CarHero } from "../../models/car-hero.ts";
import { CarIntro } from "../../models/car-intro.ts";
import { ColorViewer } from "../../models/color-viewer.ts";
import { Stage } from "../../shared/stage.ts";

export const staticPaths = async ({ locale, signal }: { locale: string; signal: AbortSignal }) =>
  (await cars.list(locale, signal)).map(({ slug }) => ({ slug }));

export const load = async ({ params, locale, signal }: LoadContext) => {
  const [car, all] = await Promise.all([cars.find(params.slug, locale, signal), cars.list(locale, signal)]);
  if (!car) return notFound();
  const { slug, name, tagline } = nextCar(all, car.slug);
  return { car, next: { slug, name, tagline } };
};

export const meta: PageMetaBuilder<typeof load> = ({ locale, data: { car } }) => ({
  title: `${car.name}: ${car.tagline} | Teduh`,
  description: car.intro,
  image: `/og-${car.slug}.jpg`,
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "Car",
    name: `Teduh ${car.name}`,
    description: `${car.intro} ${getString(locale, "footer_sample")}`,
    image: `${import.meta.env.VITE_SITE_URL}/og-${car.slug}.jpg`,
    brand: { "@type": "Brand", name: "Teduh" },
    seatingCapacity: car.facts.seats,
    fuelType: "Electricity",
    color: car.colors.map((c) => c.name),
    offers: car.variants.map((v) => ({ "@type": "Offer", name: v.name, price: v.priceIdr, priceCurrency: "IDR", availability: "https://schema.org/PreOrder" })),
    additionalProperty: { "@type": "PropertyValue", name: "Range", value: baseVariant(car).rangeKm, unitCode: "KMT" },
  },
});

const ModelPage = ({ data: { car, next } }: PageProps<typeof load>) => {
  CarHero(car);
  CarIntro(car);
  const [first, second] = car.story;
  Stage({ id: `story-${first.picture}`, picture: first.picture, alt: first.alt, title: first.title, text: first.body });
  ColorViewer(car);
  Stage({ id: `story-${second.picture}`, picture: second.picture, alt: second.alt, title: second.title, text: second.body });
  CarData(car);
  Stage({
    id: "next-car", picture: `dark-${next.slug}`, alt: stringResource("car_hero_alt", next.name), title: next.name, text: next.tagline,
    action: { label: stringResource("car_next", next.name), href: `/models/${next.slug}` },
  });
};
export default ModelPage;
