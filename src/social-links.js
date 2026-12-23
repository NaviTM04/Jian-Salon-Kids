// Set only the official profile URLs supplied by the salon.
export const socialProfiles = { facebook: 'https://www.facebook.com/JianSalon', tiktok: 'https://www.tiktok.com/@jian.salon.kids.p' };

export function initSocialLinks() {
  const group = document.querySelector('.header-socials');
  document.querySelectorAll('[data-social]').forEach((link) => {
    const url = socialProfiles[link.dataset.social];
    if (!url) return;
    link.href = url;
    link.hidden = false;
  });
  if (group) group.hidden = !group.querySelector('[data-social]:not([hidden])');
}
