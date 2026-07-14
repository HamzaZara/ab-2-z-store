const images = Array.from({ length: 6 }, (_, i) => `/images/instagram/ig-${i + 1}.jpg`)

export default function InstagramGallery() {
  return (
    <section className="container-store py-14">
      <h2 className="section-title">@ab2zstore</h2>
      <p className="section-sub">Moments from kitchens we equip.</p>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {images.map((src) => (
          <a
            key={src}
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="group overflow-hidden rounded-lg"
          >
            <img
              src={src}
              alt="Instagram"
              loading="lazy"
              className="aspect-square w-full object-cover transition duration-500 group-hover:scale-110"
            />
          </a>
        ))}
      </div>
    </section>
  )
}
