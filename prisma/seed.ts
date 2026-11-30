import { PrismaClient, Language, Format, SeatType, FoodCategory } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const movies = [
  ["The Last Light", "Drama|Mystery", "ENGLISH|HINDI", "A", 128, "A city that never sleeps hides a story no one remembers.", "NOW_SHOWING"],
  ["Monsoon Letters", "Romance|Drama", "HINDI", "UA", 142, "Two strangers find each other in the pages of a forgotten letter.", "NOW_SHOWING"],
  ["Kaala Paani", "Thriller|Action", "KANNADA", "UA", 134, "A rescue mission becomes a race against a rising tide.", "NOW_SHOWING"],
  ["Orbit 9", "Sci-Fi|Adventure", "ENGLISH|TAMIL", "UA", 151, "The crew of a lost spacecraft receives a signal from home.", "NOW_SHOWING"],
  ["A Second Sunday", "Comedy|Drama", "HINDI|ENGLISH", "U", 116, "A family learns to make room for the unexpected.", "NOW_SHOWING"],
  ["Vaanam", "Action|Drama", "TAMIL", "UA", 147, "A small-town mechanic takes on a powerful dynasty.", "NOW_SHOWING"],
  ["Chitra", "Drama|Romance", "KANNADA|TELUGU", "U", 122, "An artist discovers beauty in the things she cannot keep.", "NOW_SHOWING"],
  ["The Paper Kingdom", "Fantasy|Adventure", "ENGLISH", "UA", 139, "A young cartographer maps a world that changes overnight.", "NOW_SHOWING"],
  ["Sunday, Somewhere", "Romance|Comedy", "HINDI", "U", 109, "One missed train. One perfect day. No plans at all.", "COMING_SOON"],
  ["Nila", "Thriller|Mystery", "TAMIL|TELUGU", "A", 131, "A coastal village hears a voice from beneath the moonlit sea.", "COMING_SOON"],
  ["Wildflower", "Drama", "ENGLISH|HINDI", "UA", 126, "A botanist returns home to save the garden she left behind.", "COMING_SOON"],
  ["Raja Rani 2", "Action|Comedy", "TELUGU|HINDI", "UA", 145, "Two rivals inherit the same throne—and the same problem.", "COMING_SOON"]
] as const;
const cities = [{ name:"Bengaluru",state:"Karnataka"},{name:"Mumbai",state:"Maharashtra"},{name:"Delhi",state:"Delhi"}];
const cinemaNames = [["Aurora Luxe", "Crescent Cinemas"], ["Harbour Lights", "Metro Screens"], ["Capital Picturehouse", "The Grand Reel"]];
const food = [
  ["Classic Salted Popcorn","Freshly popped and perfectly salted.","POPCORN",true,"Regular",14900],["Caramel Popcorn","Sweet, crunchy and made for the credits.","POPCORN",true,"Regular",17900],["Large Butter Popcorn","A classic with extra butter.","POPCORN",true,"Large",22900],["Cheese Popcorn","Warm cheddar seasoning.","POPCORN",true,"Regular",18900],["Movie Night Combo","Large popcorn and two cold drinks.","COMBO",true,"Large",44900],["Date Night Combo","Caramel popcorn and two drinks.","COMBO",true,"Regular",39900],["Family Feast","Two large popcorns, nachos and four drinks.","COMBO",true,"Large",79900],["Iced Cola","Cold and refreshing.","BEVERAGE",true,"Regular",9900],["Sparkling Lime","Citrus sparkle, no added sugar.","BEVERAGE",true,"Regular",12900],["Still Water","Chilled 500 ml water.","BEVERAGE",true,"500 ml",4900],["Cold Coffee","Smooth, slow-brewed coffee.","BEVERAGE",true,"Regular",15900],["Cheese Nachos","Crispy nachos with warm cheese dip.","SNACK",true,"Regular",19900],["Chilli Nachos","A little heat, a lot of crunch.","SNACK",true,"Regular",21900],["Chocolate Brownie","Soft-centred and rich.","SNACK",true,"Piece",14900],["Chicken Popcorn","Crispy, seasoned chicken bites.","SNACK",false,"Regular",24900]
] as const;

async function main() {
  const isProduction = process.env.NODE_ENV === "production";
  const adminEmail = process.env.ADMIN_EMAIL ?? (isProduction ? undefined : "admin@lumora.dev");
  const adminPassword = process.env.ADMIN_PASSWORD ?? (isProduction ? undefined : "Admin@123");

  if (adminEmail && adminPassword) {
    const adminPasswordHash = await bcrypt.hash(adminPassword, 10);
    await prisma.user.upsert({
      where: { email: adminEmail.toLowerCase() },
      update: { role: "ADMIN" },
      create: { name: "Lumora Admin", email: adminEmail.toLowerCase(), passwordHash: adminPasswordHash, role: "ADMIN" }
    });
  }

  if (!isProduction) {
    const demoPasswordHash = await bcrypt.hash("Admin@123", 10);
    for (const [name, email] of [["Aarav Mehta", "aarav@lumora.dev"], ["Mira Rao", "mira@lumora.dev"]]) {
      await prisma.user.upsert({ where: { email }, update: {}, create: { name, email, passwordHash: demoPasswordHash, role: "USER" } });
    }
  }
  const cityRecords=[];
  for (const city of cities) cityRecords.push(await prisma.city.upsert({where:{name_state:{name:city.name,state:city.state}},update:{},create:city}));
  const cinemas=[];
  for (let ci=0;ci<cityRecords.length;ci++) for (const name of cinemaNames[ci]) {
    let cinema=await prisma.cinema.findFirst({where:{name,cityId:cityRecords[ci].id}});
    if(!cinema) cinema=await prisma.cinema.create({data:{name,cityId:cityRecords[ci].id,address:`${["Indiranagar","Bandra West","Connaught Place"][ci]}, ${cityRecords[ci].name}`}});
    cinemas.push(cinema);
  }
  const screens=[];
  for(const cinema of cinemas) for(let i=1;i<=2;i++) {
    const screen=await prisma.screen.upsert({where:{cinemaId_name:{cinemaId:cinema.id,name:`Screen ${i}`}},update:{},create:{cinemaId:cinema.id,name:`Screen ${i}`}});
    screens.push(screen);
    const rows=i===1?"ABCDEFGHIJKL".split(""):["A","B","C","D","E","F"];
    const seatsPerRow=i===1?8:6;
    for(let r=0;r<rows.length;r++) for(let n=1;n<=seatsPerRow;n++) {
      const type:SeatType=r<2?"SILVER":r<5?"GOLD":r<9?"PLATINUM":"RECLINER";
      await prisma.seat.upsert({where:{screenId_rowLabel_seatNumber:{screenId:screen.id,rowLabel:rows[r],seatNumber:n}},update:{},create:{screenId:screen.id,rowLabel:rows[r],seatNumber:n,type,wheelchairAccessible:(n===1&&r===2)}});
    }
    await prisma.seat.deleteMany({where:{screenId:screen.id,OR:[{rowLabel:{notIn:rows}},{seatNumber:{gt:seatsPerRow}}],bookingSeats:{none:{}},holds:{none:{}}}});
  }
  const genreMap=new Map<string,string>();
  for(const name of new Set(movies.flatMap(m=>m[1].split("|")))) {const g=await prisma.genre.upsert({where:{name},update:{},create:{name}});genreMap.set(name,g.id)}
  const movieRecords=[];
  const now=new Date();
  for(let i=0;i<movies.length;i++) {
    const [title,genreList,languageList,certificate,runtimeMinutes,synopsis,status]=movies[i];
    const releaseDate=new Date(now);releaseDate.setDate(now.getDate()+(status==="COMING_SOON"?12-i:-(i+3)));
    const slug=title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    const row=await prisma.movie.upsert({where:{slug},update:{trailerUrl:"https://www.youtube.com/embed/aqz-KE-bpKQ"},create:{title,slug,synopsis,runtimeMinutes,certificate,posterUrl:`https://picsum.photos/seed/lumora-${i+1}/600/900`,backdropUrl:`https://picsum.photos/seed/lumora-backdrop-${i+1}/1800/1000`,trailerUrl:"https://www.youtube.com/embed/aqz-KE-bpKQ",releaseDate,status:status as "NOW_SHOWING"|"COMING_SOON",popularity:100-i*5,genres:{connect:genreList.split("|").map(n=>({id:genreMap.get(n)!}))},languages:{create:languageList.split("|").map(language=>({language:language as Language}))}}});
    movieRecords.push(row);
    const names=[`${["Ishaan","Ananya","Rohan","Tara"][i%4]} ${["Kapoor","Rao","Shah","Nair"][(i+1)%4]}`,"Dev Malhotra","Sana Iyer","Kiran Joshi"];
    for(let k=0;k<names.length;k++) {
      let person=await prisma.castMember.findFirst({where:{name:names[k]}});if(!person)person=await prisma.castMember.create({data:{name:names[k]}});
      await prisma.movieCredit.upsert({where:{movieId_castMemberId_department:{movieId:row.id,castMemberId:person.id,department:k===3?"DIRECTOR":"CAST"}},update:{},create:{movieId:row.id,castMemberId:person.id,department:k===3?"DIRECTOR":"CAST",character:k===3?null:["Lead","Supporting","Guest"][k%3]}});
    }
  }
  if(await prisma.show.count()===0) {
    const times=[[10,0],[14,0],[19,0]];
    for(let day=0;day<7;day++) for(let s=0;s<screens.length;s++) for(let t=0;t<times.length;t++) {
      const start=new Date();start.setDate(start.getDate()+day);start.setHours(times[t][0],times[t][1],0,0);
      const end=new Date(start.getTime()+135*60_000);
      const movieIndex=(s*2+day+t)%8;const movie=movieRecords[movieIndex];
      await prisma.show.create({data:{movieId:movie.id,screenId:screens[s].id,startTime:start,endTime:end,format:(t===2?"IMAX":t===1?"THREE_D":"TWO_D") as Format,language:movies[movieIndex][2].split("|")[0] as Language,basePrice:25000+t*5000}});
    }
  }
  for(let i=0;i<movieRecords.length;i++) await prisma.show.updateMany({where:{movieId:movieRecords[i].id},data:{language:movies[i][2].split("|")[0] as Language}});
  for(const [name,description,category,vegetarian,size,pricePaise] of food) {
    const existing=await prisma.foodItem.findFirst({where:{name,size}});
    if(!existing) await prisma.foodItem.create({data:{name,description,category:category as FoodCategory,vegetarian,size,pricePaise}});
  }
  await prisma.coupon.upsert({where:{code:"LUMORA10"},update:{},create:{code:"LUMORA10",percentOff:10,maxDiscountPaise:15000}});
  await prisma.coupon.upsert({where:{code:"FIRST50"},update:{},create:{code:"FIRST50",fixedOffPaise:5000,firstBookingOnly:true}});
  console.info(`Seeded ${movieRecords.length} movies, ${screens.length} screens, and ${(await prisma.show.count())} shows.`);
}

main().catch(error=>{console.error(error);process.exit(1)}).finally(()=>prisma.$disconnect());
