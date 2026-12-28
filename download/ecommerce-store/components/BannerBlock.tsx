// One banner block, rendered wherever the admin placed it.
// If the banner has an image it is used as the background with a dark
// overlay; otherwise a soft theme gradient is used.

type BannerData = {
  id: number;
  placement: string;
  enabled: boolean;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  buttonText: string;
};

export default function BannerBlock({ banner }: { banner: BannerData }) {
  if (!banner.enabled) return null;
  const hasImage = Boolean(banner.image);
  return (
    <section
      className={`banner${hasImage ? " has-image" : ""}`}
      style={hasImage ? { backgroundImage: `url(${banner.image})` } : undefined}
    >
      <div className="banner-inner">
        <h2 className="banner-title">{banner.title}</h2>
        {banner.subtitle && <p className="banner-subtitle">{banner.subtitle}</p>}
        {banner.buttonText && banner.link && (
          <a className="btn" href={banner.link}>
            {banner.buttonText}
          </a>
        )}
      </div>
    </section>
  );
}
