function revealMunicipality() {
  const id = /^#(pueblo-\d{5})$/.exec(location.hash)?.[1];
  if (!id) return;
  const item = document.getElementById(id);
  const list = item?.closest('details');
  if (list && !list.open) {
    list.open = true;
    item.scrollIntoView({block: 'center', behavior: 'instant'});
  }
}
window.addEventListener('hashchange', revealMunicipality);
revealMunicipality();
