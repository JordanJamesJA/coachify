export const site = {
  brand: 'Coachify',
  navigation: [
    { label: 'Home', href: '/' },
    { label: 'Coaches', href: '/coaches' },
    { label: 'Book a Slot', href: '/book-a-slot' },
    { label: 'Contact Us', href: '/#contact' },
  ] as readonly { label: string; href?: string }[],
  rights: 'All Rights Reserved',
}
