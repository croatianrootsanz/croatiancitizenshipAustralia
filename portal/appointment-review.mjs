export const regions=[['','Select state or territory'],['WA','Western Australia'],['VIC','Victoria'],['SA','South Australia'],['TAS','Tasmania'],['NSW','New South Wales'],['QLD','Queensland'],['NT','Northern Territory'],['ACT','Australian Capital Territory']];
const offices={WA:'Perth',VIC:'Melbourne',SA:'Melbourne',TAS:'Melbourne',NSW:'Sydney',QLD:'Sydney',NT:'Sydney',ACT:'Canberra'};
export function appointmentRisk(country,s){
 const issues=[];
 if(country==='New Zealand'){if(s.residenceConfirmed!=='yes')issues.push('Confirm New Zealand appointment arrangements with the Croatian Embassy in Canberra using its dedicated New Zealand enquiry contact, and confirm acceptable residence evidence.');return {office:'Confirm New Zealand arrangements',issues}}
 const office=offices[s.residenceRegion]||'';
 if(s.residenceRegion==='NSW'&&s.residenceConfirmed!=='yes')issues.push('Some NSW areas bordering the ACT fall within Canberra jurisdiction. Confirm your local office with the embassy.');
 if(!office)issues.push('Select current Australian residence to identify the correct consular office.');
 if(s.licenceRegion&&s.residenceRegion&&s.licenceRegion!==s.residenceRegion)issues.push('Your licence jurisdiction differs from your current residence. Ask the consulate which current-residence proof it accepts before travelling or ordering certificates.');
 if(s.bookedOffice&&office&&s.bookedOffice!==office)issues.push('The booked office differs from the office for your stated residence. Confirm your appointment jurisdiction.');
 if(s.residenceConfirmed!=='yes')issues.push('Confirm with the office that your residence evidence is acceptable.');
 return {office,issues}
}
