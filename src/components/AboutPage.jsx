import React from 'react';

export default function AboutPage() {
  return (
    <div className="max-w-[1200px] mx-auto py-6 px-3 md:px-5 space-y-5">
      <div className="ecom-section bg-gradient-to-br from-[#f8faff] via-[#ffffff] to-[#fff5f7] relative overflow-hidden p-6 sm:p-8 space-y-4">
        <div className="absolute top-0 left-0 right-0 h-[3px] spectrum-ribbon" />
        <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#d9232d] bg-[#fae0e1]/75 px-2.5 py-1 rounded-[4px]">
          33+ Years Engineering Excellence
        </span>
        <h1 className="text-[22px] sm:text-[26px] font-bold text-[#1e293b]">
          About Siddhi Kabel Corporation Pvt Ltd
        </h1>
        <p className="text-[13.5px] text-[#526075] leading-relaxed max-w-3xl">
          Headquartered in Banashankari 3rd Stage, Bengaluru, Siddhi Kabel Corporation Pvt Ltd has been an authorized
          stockist and technology partner for premier international electrical and industrial automation manufacturers
          for over 33 years.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="card-sheen bg-tech-grid p-4 bg-gradient-to-br from-[#fff7f0] to-[#fffcfa] rounded-[10px] border border-[#f7dac2] border-l-4 border-l-[#FF5900] hover:-translate-y-1 hover:shadow-md transition-all duration-200">
            <h3 className="font-bold text-[#1e293b] text-[14px]">LAPP Official Distributor</h3>
            <p className="text-[12.5px] text-[#526075] mt-1 leading-relaxed">
              Direct from Stuttgart &amp; Bengaluru manufacturing plants. Over 40,000 SKUs in ÖLFLEX, UNITRONIC, SKINTOP,
              and SILVYN.
            </p>
          </div>
          <div className="card-sheen bg-tech-grid p-4 bg-gradient-to-br from-[#f1f7ff] to-[#fafcff] rounded-[10px] border border-[#cfe0f7] border-l-4 border-l-[#0065B3] hover:-translate-y-1 hover:shadow-md transition-all duration-200">
            <h3 className="font-bold text-[#1e293b] text-[14px]">EATON Switchgear Partner</h3>
            <p className="text-[12.5px] text-[#526075] mt-1 leading-relaxed">
              Authorized dealer for NZM MCCB, ACB, VCB, DILM Contactors, and Bussmann High Speed Semiconductor Fuses.
            </p>
          </div>
          <div className="card-sheen bg-tech-grid p-4 bg-gradient-to-br from-[#fffdf0] to-[#fffef8] rounded-[10px] border border-[#f2df94] border-l-4 border-l-[#D97706] hover:-translate-y-1 hover:shadow-md transition-all duration-200">
            <h3 className="font-bold text-[#1e293b] text-[14px]">PARTEX Marking Systems</h3>
            <p className="text-[12.5px] text-[#526075] mt-1 leading-relaxed">
              Swedish precision wire identification machines, wire markers, cable ties, and heat shrink solutions.
            </p>
          </div>
          <div className="card-sheen bg-tech-grid p-4 bg-gradient-to-br from-[#fff2f3] to-[#fffafa] rounded-[10px] border border-[#f4cbd0] border-l-4 border-l-[#d9232d] hover:-translate-y-1 hover:shadow-md transition-all duration-200">
            <h3 className="font-bold text-[#1e293b] text-[14px]">MENNEKES Industrial Plugs</h3>
            <p className="text-[12.5px] text-[#526075] mt-1 leading-relaxed">
              German engineered CEE plugs, receptacles, switched and interlocked sockets, and AMAXX modular units.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
