const commons = (file) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=1200`;
window.MUSAFIR_SEED_VEHICLES = [
  {brand:'Mahindra',name:'Scorpio-N',category:'SUV',gear:'Manual / Automatic',fuel:'Diesel',seats:7,price:5400,image:'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=82',alt:'Dark SUV on a mountain road'},
  {brand:'Mahindra',name:'XUV700',category:'SUV',gear:'Automatic',fuel:'Diesel',seats:7,price:5200,image:commons('2023 Mahindra XUV700 AX7L front.jpg'),alt:'Mahindra XUV700 in dark finish'},
  {brand:'Hyundai',name:'Creta',category:'SUV',gear:'Automatic',fuel:'Petrol',seats:5,price:3800,image:commons('2024 Hyundai Creta 1.5 MPi SX(O) (India) front view.png'),alt:'2024 Hyundai Creta in India'},
  {brand:'Toyota',name:'Fortuner',category:'Premium',gear:'Automatic',fuel:'Diesel',seats:7,price:8900,image:commons('Toyota Fortuner.jpg'),alt:'Toyota Fortuner SUV'},
  {brand:'Honda',name:'City',category:'Sedan',gear:'Automatic',fuel:'Petrol',seats:5,price:3200,image:commons('2022 Honda City ZX i-VTEC (India) front view.jpg'),alt:'Honda City sedan'},
  {brand:'Maruti Suzuki',name:'Swift',category:'Hatchback',gear:'Manual',fuel:'Petrol',seats:5,price:2100,image:'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=82',alt:'Compact hatchback for city travel'},
];
