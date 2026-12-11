import React from 'react';
import {
  Award,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  Building2,
  Truck,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { AppView } from '../types/catalog';
import { BRANDS, BRAND_ORDER } from '../data/brands';
import { BrandLogoMark } from '../components/BrandLogos';

interface AboutPageProps {
  onNavigate: (view: AppView) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="w-full bg-[#FAF8F5] min-h-screen pb-14">
      {/* Header Banner */}
      <section className="bg-[#102A43] text-white border-b border-slate-800">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8 py-12 space-y-4">
          <p className="text-xs font-bold text-amber-300">
            Established Industrial Electrical Partner · ISO 9001:2015 Certified
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight max-w-3xl text-balance">
            Siddhi Kabel Corporation Private Limited — 33+ Years of Genuine OEM Cable &amp; Switchgear Supply.
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            Headquartered in Banashankari 3rd Stage, Bengaluru, Siddhi Kabel Corporation Pvt Ltd
            serves automation OEMs, switchboard panel builders, machine-tool manufacturers, and EPC
            infrastructure contractors across India with direct factory-backed inventory.
          </p>
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8 pt-10 space-y-10">
        {/* Core Credentials Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Award,
              title: '33+ Years Trust',
              desc: 'Three decades of uninterrupted technical supply to Karnataka, Tamil Nadu, Telangana, and pan-India factories.',
            },
            {
              icon: ShieldCheck,
              title: '100% Genuine OEM',
              desc: 'Direct authorised stockist for LAPP, EATON, PARTEX, and MENNEKES with full manufacturer test certificates.',
            },
            {
              icon: Truck,
              title: 'Cut-to-Length Hub',
              desc: 'Precision cable reeling, ±5% length accuracy, and rapid surface or priority air freight dispatch from Bengaluru.',
            },
            {
              icon: Building2,
              title: 'GST & ISO Compliant',
              desc: 'Transparent GST invoicing (GSTIN 29AAKCS4821B1Z4), revision-controlled B2B quotations, and ARC support.',
            },
          ].map((item) => (
            <div key={item.title} className="bg-white border border-[#E5E0D8] rounded-xl p-5 space-y-2.5">
              <item.icon className="w-5 h-5 text-[#C9252C]" />
              <h2 className="text-sm font-extrabold text-slate-900">{item.title}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Authorised Dealerships Section */}
        <section className="bg-white border border-[#E5E0D8] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Our Authorised Dealerships &amp; Product Lines
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Click any partner brand below to browse stocked SKUs and technical specifications.
            </p>
          </div>

          <div className="divide-y divide-slate-200">
            {BRAND_ORDER.map((brandId) => {
              const brand = BRANDS[brandId];
              return (
                <div
                  key={brandId}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-3xl">
                    <div className="flex items-center gap-3 flex-wrap">
                      <BrandLogoMark brand={brandId} className="h-5 w-auto" />
                      <span className="text-xs font-semibold text-slate-500">{brand.origin}</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{brand.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'brand', brandId })}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C9252C] hover:underline shrink-0 cursor-pointer"
                  >
                    <span>Explore {brand.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Registered Office & Industries Served */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-[#E5E0D8] rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">Industries We Serve</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
              {[
                'CNC & Machine Tool OEMs',
                'PCC / MCC Switchboard Panel Builders',
                'Industrial Automation & Robotics',
                'Pharmaceutical & Cleanroom Facilities',
                'Food, Beverage & Packaging Lines',
                'Data Centers & Commercial Infrastructure',
                'Renewable Solar & EV Charging Hubs',
                'Process Industries & Heavy Engineering',
              ].map((ind) => (
                <div key={ind} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">{ind}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#FAF3EB] border border-[#E8DAC8] rounded-xl p-6 space-y-3 text-xs">
            <h2 className="text-lg font-extrabold text-slate-900">
              Registered Office &amp; Bengaluru Dispatch Hub
            </h2>
            <div className="space-y-2.5 text-slate-700">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#C9252C] shrink-0 mt-0.5" />
                <span>
                  1st block, Siddhi, No 3, 1st Main Rd, Banashankari 3rd Stage, Bengaluru, Karnataka
                  560085
                </span>
              </p>
              <p className="font-mono font-bold text-slate-900">GSTIN: 29AAKCS4821B1Z4</p>
              <p className="flex items-center gap-2 font-mono">
                <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>+91 9886058511 / +91 9620000947</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#1E3A8A] shrink-0" />
                <span>sales@siddhikabel.com · enquiry@siddhikabel.com</span>
              </p>
            </div>
            <div className="pt-2 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'quotation' })}
                className="bg-[#C9252C] hover:bg-[#A31B21] text-white font-bold px-4 py-2 rounded-lg cursor-pointer"
              >
                Open Quotation Builder
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'help' })}
                className="bg-white border border-slate-300 text-slate-800 font-bold px-4 py-2 rounded-lg cursor-pointer"
              >
                Commercial Terms &amp; Help
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
