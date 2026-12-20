import React, { useMemo, useState } from 'react';
import {
  Store, CheckCircle2, LogOut, MapPin, Navigation, ArrowLeft,
  Clock, SlidersHorizontal, PlusCircle, CreditCard, BarChart2, User, Search, ImagePlus, Video,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { getParkingPhoto, saveParkingPhoto } from '../../lib/zoneImages';
import { NAGPUR_LOCALITY_WARDS } from '../../lib/nagpurWards';
import { ParkingZone } from '../../types';

const NAGPUR_CENTER = { lat: 21.1458, lng: 79.0882 };

function calcDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

type SortOption = 'slots_desc' | 'distance_asc' | 'price_asc' | 'price_desc';
type PortalTab = 'browse' | 'list';

export const ShopkeeperPortal: React.FC = () => {
  const { zones, addZone } = useApp();
  const { user, logout } = useAuth();

  const [tab, setTab] = useState<PortalTab>('browse');
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('distance_asc');
  const [selected, setSelected] = useState<{ zone: ParkingZone; meters: number; idx: number } | null>(null);
  const [bookingMode, setBookingMode] = useState<'single' | 'mass' | 'monthly'>('single');
  const [showPayment, setShowPayment] = useState(false);
  const [toast, setToast] = useState('');

  // Booking form fields (auto-fetched from login, placeholders only)
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [bookPhone, setBookPhone] = useState(user?.phone || '');
  const [vehicleNo, setVehicleNo] = useState('');
  const [bookSlots, setBookSlots] = useState('');
  const [bookHours, setBookHours] = useState('');
  const [paymentDone, setPaymentDone] = useState(false);

  // List new parking place form (placeholders only + photo upload + locality dropdown auto-fetch ward)
  const [newName, setNewName] = useState('');
  const [newOwner, setNewOwner] = useState(user?.name || '');
  const [newPhone, setNewPhone] = useState(user?.phone || '');
  const [newLocality, setNewLocality] = useState('');
  const [newWard, setNewWard] = useState('');
  const [newCapacity, setNewCapacity] = useState('');
  const [newHours, setNewHours] = useState('');
  const [newVisitorPrice, setNewVisitorPrice] = useState('');
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [videoName, setVideoName] = useState<string>('');

  const sortedZones = useMemo(() => {
    const withDist = zones
      .filter((z) => `${z.name} ${z.locality}`.toLowerCase().includes(search.toLowerCase()))
      .map((z, idx) => ({
        zone: z,
        idx,
        meters: calcDistanceMeters(NAGPUR_CENTER.lat, NAGPUR_CENTER.lng, z.latitude, z.longitude),
      }));
    return withDist.sort((a, b) => {
      if (sortBy === 'slots_desc') return b.zone.available_spaces - a.zone.available_spaces;
      if (sortBy === 'distance_asc') return a.meters - b.meters;
      if (sortBy === 'price_asc') return a.zone.pricing.visitor - b.zone.pricing.visitor;
      return b.zone.pricing.visitor - a.zone.pricing.visitor;
    });
  }, [zones, search, sortBy]);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4500);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoPreviews((prev) => [...prev, String(reader.result || '')]);
    reader.readAsDataURL(file);
  };

  const handleLocalityChange = (loc: string) => {
    setNewLocality(loc);
    setNewWard(NAGPUR_LOCALITY_WARDS[loc] || '');
  };

  const handleListSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newLocality) return;
    const tempId = `shop-${Date.now()}`;
    if (photoPreviews.length > 0) saveParkingPhoto(tempId, photoPreviews[0]);
    addZone({
      name: newName.trim(),
      locality: newLocality,
      ward: newWard || 'Ward 18',
      latitude: 21.1458 + (Math.random() - 0.5) * 0.02,
      longitude: 79.0882 + (Math.random() - 0.5) * 0.02,
      source_type: 'private_shop',
      vehicle_type: 'both',
      capacity: Number(newCapacity) || 20,
      available_spaces: Number(newCapacity) || 20,
      confidence_pct: 80,
      operating_hours: newHours || '09:00 - 21:00',
      pricing: { shop_owner: 0, staff: 5, regular_customer: 10, visitor: Number(newVisitorPrice) || 25 },
      legal_status: 'pending',
      source_name: `${newOwner || 'Shop Owner'} (${newPhone || 'Contact provided'})`,
    });
    setNewName('');
    setNewLocality('');
    setNewWard('');
    setNewCapacity('');
    setNewHours('');
    setNewVisitorPrice('');
    setPhotoPreviews([]);
    setTab('browse');
    flash('Parking place submitted! Sent to Municipal Admin Portal for verification.');
  };

  const openPlace = (zone: ParkingZone, meters: number, idx: number) => {
    setSelected({ zone, meters, idx });
    setFirstName(user?.firstName || '');
    setLastName(user?.lastName || '');
    setBookPhone(user?.phone || '');
    setShowPayment(false);
    setPaymentDone(false);
  };

  if (selected) {
    const { zone, meters, idx } = selected;
    const avgBookingsPerDay = Math.max(4, Math.round(zone.capacity * 0.55));
    const slotsNum = bookingMode === 'single' ? 1 : Math.max(0, Number(bookSlots) || 0);
    const hrsNum = Math.max(0, Number(bookHours) || 0);
    const ratePerHr = zone.pricing.visitor;
    const monthlyRate = zone.pricing.regular_customer * 120 || 1200;
    const totalAmount = bookingMode === "monthly" ? slotsNum * monthlyRate : slotsNum * hrsNum * ratePerHr;
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${zone.latitude},${zone.longitude}`;

    return (
      <div className="min-h-screen bg-[#EEF2F6] flex flex-col items-center">
        <div className="w-full max-w-lg min-h-screen bg-[#F5F7FA] shadow-sm flex flex-col">
          <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between">
            <button onClick={() => { setSelected(null); setShowPayment(false); setPaymentDone(false); }} className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <span className="text-xs font-bold text-black truncate max-w-[200px]">{zone.name}</span>
            <button onClick={logout} className="text-xs text-red-600 font-semibold">Logout</button>
          </header>

          <main className="p-4 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="relative h-40 bg-slate-200">
                <img src={getParkingPhoto(zone.id, idx)} alt={zone.name} className="w-full h-full object-cover" />
                <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-500 text-white">
                  {zone.available_spaces}/{zone.capacity} Open
                </span>
              </div>
              <div className="p-4 space-y-3 text-xs">
                <h1 className="text-base font-bold text-black">{zone.name}</h1>
                <div className="grid grid-cols-2 gap-2.5 bg-slate-50 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 text-slate-700"><MapPin className="w-3.5 h-3.5 text-orange-500" /> {zone.locality} ({meters} m)</div>
                  <div className="flex items-center gap-1.5 text-slate-700"><User className="w-3.5 h-3.5 text-orange-500" /> {zone.source_name}</div>
                  <div className="flex items-center gap-1.5 text-slate-700"><Clock className="w-3.5 h-3.5 text-orange-500" /> {zone.operating_hours}</div>
                  <div className="flex items-center gap-1.5 text-slate-700"><BarChart2 className="w-3.5 h-3.5 text-orange-500" /> Avg {avgBookingsPerDay} bookings/day</div>
                </div>

                {/* Clickable price cards switch between Mass Booking and Single Booking */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBookingMode('mass')}
                    className={`rounded-xl p-2.5 text-center border transition ${bookingMode === 'mass' ? 'bg-orange-500 text-white border-emerald-600 shadow-sm' : 'bg-orange-50 border-orange-200 text-black'}`}
                  >
                    <div className={`text-[10px] ${bookingMode === 'mass' ? 'text-emerald-100' : 'text-orange-600'}`}>Monthly / Mass Booking</div>
                    <div className="text-sm font-bold">₹{(zone.pricing.regular_customer * 120 || 1200).toLocaleString('en-IN')}/mo</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingMode('single')}
                    className={`rounded-xl p-2.5 text-center border transition ${bookingMode === 'single' ? 'bg-orange-500 text-white border-emerald-600 shadow-sm' : 'bg-slate-50 border-slate-200 text-black'}`}
                  >
                    <div className={`text-[10px] ${bookingMode === 'single' ? 'text-emerald-100' : 'text-slate-600'}`}>Visitor / Single Booking</div>
                    <div className="text-sm font-bold">₹{zone.pricing.visitor}/hr</div>
                  </button>
                </div>

                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="w-full border border-orange-500 text-orange-600 py-2 rounded-xl font-semibold flex items-center justify-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5" /> Directions
                </a>
              </div>
            </div>

            {showPayment ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3 text-xs">
                <h2 className="text-sm font-bold text-black flex items-center gap-1.5"><CreditCard className="w-4 h-4 text-orange-500" /> Payment Section</h2>
                {paymentDone ? (
                  <div className="bg-orange-50 border border-orange-200 text-emerald-800 p-3.5 rounded-xl font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Payment of ₹{totalAmount} successful! {bookingMode === 'mass' ? `Mass booking (${slotsNum} slots)` : 'Single booking'} confirmed for {firstName} {lastName}.
                  </div>
                ) : (
                  <>
                    <div className="bg-slate-50 rounded-xl p-3 space-y-1">
                      <div className="flex justify-between"><span>Name:</span><strong>{firstName} {lastName}</strong></div>
                      <div className="flex justify-between"><span>Phone:</span><strong>{bookPhone}</strong></div>
                      <div className="flex justify-between"><span>Vehicle:</span><strong>{vehicleNo}</strong></div>
                      <div className="flex justify-between"><span>Calculation:</span><strong>{slotsNum} × {hrsNum} hr × ₹{ratePerHr}</strong></div>
                      <div className="flex justify-between text-sm pt-2 border-t border-slate-200"><span>Total Payable:</span><strong className="text-orange-600">₹{totalAmount}</strong></div>
                    </div>
                    <button onClick={() => setPaymentDone(true)} className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-xl">
                      Pay ₹{totalAmount} &amp; Confirm Booking
                    </button>
                  </>
                )}
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setShowPayment(true); }} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3 text-xs">
                <div className="grid grid-cols-3 bg-neutral-100 p-1 rounded-xl font-semibold text-[11px]">
                  <button type="button" onClick={() => setBookingMode("single")} className={`py-2 rounded-lg ${bookingMode === "single" ? "bg-orange-500 text-white" : "text-neutral-600"}`}>Single</button>
                  <button type="button" onClick={() => setBookingMode("mass")} className={`py-2 rounded-lg ${bookingMode === "mass" ? "bg-orange-500 text-white" : "text-neutral-600"}`}>Mass</button>
                  <button type="button" onClick={() => setBookingMode("monthly")} className={`py-2 rounded-lg ${bookingMode === "monthly" ? "bg-orange-500 text-white" : "text-neutral-600"}`}>Monthly</button>
                </div>
                {bookingMode === "monthly" && (
                  <div className="bg-orange-50 border border-orange-200 rounded-xl p-2.5 text-[11px] flex justify-between">
                    <span>Single Vehicle: <strong>₹{monthlyRate.toLocaleString("en-IN")}/mo</strong></span>
                    <span>Multiple ({slotsNum || 2}): <strong>₹{((slotsNum || 2) * monthlyRate).toLocaleString("en-IN")}/mo</strong></span>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <input required placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
                  <input required placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
                </div>
                <input required type="tel" placeholder="Contact Number" value={bookPhone} onChange={(e) => setBookPhone(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
                <input required placeholder="Vehicle Number (CAPITAL)" value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value.toUpperCase())} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 uppercase tracking-wider font-semibold" />
                <div className="grid grid-cols-2 gap-2">
                  {bookingMode === 'mass' && (<input type="number" min={2} max={100} required placeholder="No. of Vehicles / Slots" value={bookSlots} onChange={(e) => setBookSlots(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />)}
                  <input type="number" min={1} max={24} required placeholder="Duration (hrs)" value={bookHours} onChange={(e) => setBookHours(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between">
                  <span className="text-slate-600">
                    {slotsNum > 0 && hrsNum > 0 ? `${slotsNum} vehicle(s) × ${hrsNum} hr(s) × ₹${ratePerHr}` : 'Enter vehicles & duration to calculate'}
                  </span>
                  <span className="text-sm font-bold text-black">₹{totalAmount}</span>
                </div>
                <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-xl">
                  Proceed to Payment{totalAmount > 0 ? ` (₹${totalAmount})` : ''}
                </button>
              </form>
            )}
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EEF2F6] flex flex-col items-center">
      <div className="w-full max-w-lg min-h-screen bg-[#F5F7FA] shadow-sm flex flex-col">
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center"><Store className="w-4 h-4" /></div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-black">ParkWise</div>
              <div className="text-[10px] text-slate-500">Shopkeeper Portal</div>
            </div>
          </div>
          <button onClick={logout} className="text-xs font-semibold text-red-600 border border-red-200 px-2.5 py-1.5 rounded-lg hover:bg-red-50 flex items-center gap-1"><LogOut className="w-3.5 h-3.5" /> Logout</button>
        </header>

        <main className="flex-1 p-4 space-y-4 pb-10">
          {toast && (
            <div className="bg-orange-50 border border-orange-200 text-emerald-800 px-3 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2"><CheckCircle2 className="w-4 h-4 shrink-0" /> <span>{toast}</span></div>
          )}

          <div className="grid grid-cols-2 bg-white border border-slate-200 p-1 rounded-xl text-xs font-semibold">
            <button onClick={() => setTab('browse')} className={`py-2 rounded-lg transition ${tab === 'browse' ? 'bg-orange-500 text-white' : 'text-slate-600'}`}>Available Sites</button>
            <button onClick={() => setTab('list')} className={`py-2 rounded-lg transition flex items-center justify-center gap-1 ${tab === 'list' ? 'bg-orange-500 text-white' : 'text-slate-600'}`}><PlusCircle className="w-3.5 h-3.5" /> List Parking Place</button>
          </div>

          {tab === 'list' ? (
            <form onSubmit={handleListSubmit} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3 text-xs">
              <div>
                <h2 className="text-sm font-bold text-black">List Your Parking Place</h2>
                <p className="text-[11px] text-slate-500">All details will be sent to the Municipal Admin Portal for verification.</p>
              </div>
              <input required placeholder="Parking Place Name" value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="Owner Full Name" value={newOwner} onChange={(e) => setNewOwner(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
                <input required type="tel" placeholder="Phone Number" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select required value={newLocality} onChange={(e) => handleLocalityChange(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50">
                  <option value="">Select Locality</option>
                  {Object.keys(NAGPUR_LOCALITY_WARDS).map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
                <input readOnly placeholder="Auto-fetched Ward No." value={newWard} className="border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-100 text-slate-700 font-medium" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input required type="number" min={1} placeholder="Capacity" value={newCapacity} onChange={(e) => setNewCapacity(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
                <input required placeholder="e.g. 09:00 - 21:00" value={newHours} onChange={(e) => setNewHours(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
                <input required type="number" min={5} placeholder="₹/hr" value={newVisitorPrice} onChange={(e) => setNewVisitorPrice(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50" />
              </div>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-neutral-300 rounded-xl p-4 bg-neutral-50 cursor-pointer hover:border-orange-500">
                <ImagePlus className="w-5 h-5 text-orange-500 mb-1" />
                <span className="font-semibold text-neutral-700">{photoPreviews.length > 0 ? `${photoPreviews.length} photo(s) selected (add more)` : "Upload Multiple Parking Area Photos"}</span>
                <input type="file" accept="image/*" multiple onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  files.forEach((file) => {
                    const reader = new FileReader();
                    reader.onload = () => setPhotoPreviews((prev) => [...prev, String(reader.result || "")]);
                    reader.readAsDataURL(file);
                  });
                }} className="hidden" />
                {photoPreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2 w-full">
                    {photoPreviews.map((src, i) => <img key={i} src={src} alt="Preview" className="h-16 w-full object-cover rounded-lg" />)}
                  </div>
                )}
              </label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-neutral-300 rounded-xl p-3 bg-neutral-50 cursor-pointer hover:border-orange-500">
                <Video className="w-5 h-5 text-orange-500 mb-1" />
                <span className="font-semibold text-neutral-700">{videoName ? `Video: ${videoName}` : "Upload Parking Area Video (Optional)"}</span>
                <input type="file" accept="video/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setVideoName(f.name); }} className="hidden" />
              </label>
              <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-xl">Submit for Admin Verification</button>
            </form>
          ) : (
            <>
              {/* Search bar alongside Filter icon */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search site or locality..." className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <button
                    onClick={() => setShowFilters((v) => !v)}
                    className={`p-2.5 rounded-xl border transition shrink-0 ${showFilters ? 'bg-orange-500 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200'}`}
                    title="Filter & Sort"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                  </button>
                </div>

                {showFilters && (
                  <div className="bg-white border border-slate-200 rounded-xl p-3 text-xs shadow-sm">
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium">
                      <option value="distance_asc">Min Distance (meters)</option>
                      <option value="slots_desc">Available Parking Slots (High → Low)</option>
                      <option value="price_asc">Pricing: Low to High</option>
                      <option value="price_desc">Pricing: High to Low</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {sortedZones.map(({ zone, meters, idx }) => (
                  <div key={zone.id} onClick={() => openPlace(zone, meters, idx)} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm cursor-pointer hover:border-orange-500 transition">
                    <div className="relative h-32 w-full bg-slate-200">
                      <img src={getParkingPhoto(zone.id, idx + 2)} alt={zone.name} className="w-full h-full object-cover" loading="lazy" />
                      <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-500 text-white shadow-sm">{zone.available_spaces}/{zone.capacity} Open</span>
                    </div>
                    <div className="p-4 space-y-2.5">
                      <div>
                        <h3 className="text-sm font-bold text-black">{zone.name}</h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><MapPin className="w-3.5 h-3.5 text-orange-500" /> {zone.locality} &bull; {meters} meters away</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-orange-50 border border-orange-200 rounded-xl p-2 text-center">
                          <div className="text-[10px] text-orange-600">Monthly Booking</div>
                          <div className="font-bold text-black">₹{(zone.pricing.regular_customer * 120 || 1200).toLocaleString('en-IN')}/mo</div>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 text-center">
                          <div className="text-[10px] text-slate-600">Visitor Booking</div>
                          <div className="font-bold text-black">₹{zone.pricing.visitor}/hr</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};
