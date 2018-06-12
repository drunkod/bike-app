
export default {

const tileProviders = [
  {
    name: 'OpenStreetMap',
    attribution: 'Map data © OpenStreetMap contributors',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
  },
  {
    name: 'BikeMap',
    url: 'https://{s}.tile.thunderforest.com/cycle/{z}/{x}/{y}.png?apikey=' + process.env.apikey_thunderforestcycle,
    attribution: 'Map data:'
  },
  {
    name: 'OpenTopoMap',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: 'Map data:'
  },
];
};
