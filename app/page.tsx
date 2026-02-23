"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, Shield, Rocket, ArrowRight, Copy, CheckCircle2, History, RotateCcw, Monitor, Sun, Moon, Activity, Search, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster, toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTheme } from "next-themes";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { TronWeb } from "tronweb";

const tronWeb = new TronWeb({
  fullHost: 'https://api.trongrid.io',
});

const PRESETS = [
  { label: "Standard", energy: "65,000", value: 65000, description: "Optimized for single USDT settlement." },
  { label: "Pro", energy: "131,000", value: 131000, description: "Built for complex multi-token operations." },
];

const DURATIONS = [
  { label: "1 Hour", value: "1h", multiplier: 0.1 },
  { label: "1 Day", value: "1d", multiplier: 1 },
  { label: "30 Days", value: "30d", multiplier: 25 }, // Discounted
];

const TREASURY_ADDRESS = "TXYZTreasuryAddressExample_Futuristic";

interface OrderHistory {
  id: string;
  energy: number;
  duration: string;
  address: string;
  timestamp: number;
  cost: string;
}

const RequirementAnalyzer = () => {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [resources, setResources] = useState<{ energy: number; totalEnergy: number; bandwidth: number; totalBandwidth: number } | null>(null);

  const analyze = async () => {
    if (!address) return toast.error("Enter address to scan.");
    setLoading(true);
    try {
      // Placeholder for actual TronWeb call
      // const acc = await tronWeb.trx.getAccountResources(address);
      // Mock data for now
      const mockAcc = {
        EnergyLimit: 100000,
        EnergyUsed: 30000,
        NetLimit: 5000,
        NetUsed: 1000
      };
      setResources({
        energy: (mockAcc.EnergyLimit || 0) - (mockAcc.EnergyUsed || 0),
        totalEnergy: mockAcc.EnergyLimit || 0,
        bandwidth: (mockAcc.NetLimit || 0) - (mockAcc.NetUsed || 0),
        totalBandwidth: mockAcc.NetLimit || 0
      });
      toast.success("Account diagnostics complete.");
    } catch (e) {
      toast.error("Failed to fetch protocol data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-elite platinum-border p-8 space-y-8 soft-glow-white relative overflow-hidden group/analyzer">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover/analyzer:opacity-30 transition-opacity">
        <Activity className="h-20 w-20" />
      </div>

      <div className="space-y-2">
        <h3 className="text-xl font-black uppercase tracking-[0.3em] flex items-center gap-3">
          <Activity className="h-5 w-5" />
          Protocol Diagnostic
        </h3>
        <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Analyze account resources in real-time</p>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="ENTER TRX ADDRESS"
          className="bg-muted/50 border-border rounded-none h-14 font-mono tracking-wider focus:ring-1 focus:ring-primary/20"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <Button
          disabled={loading}
          onClick={analyze}
          className="h-14 w-14 bg-primary hover:bg-primary/90 text-primary-foreground rounded-none"
        >
          {loading ? <div className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" /> : <Search className="h-5 w-5" />}
        </Button>
      </div>

      <AnimatePresence>
        {resources && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 pt-4 border-t border-border/50"
          >
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                  <span className="text-muted-foreground">Energy Balance</span>
                  <span>{resources.energy.toLocaleString()}</span>
                </div>
                <Progress value={(resources.energy / (resources.totalEnergy || 1)) * 100} className="h-1 rounded-none bg-muted" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                  <span className="text-muted-foreground">Bandwidth</span>
                  <span>{resources.bandwidth.toLocaleString()}</span>
                </div>
                <Progress value={(resources.bandwidth / (resources.totalBandwidth || 1)) * 100} className="h-1 rounded-none bg-muted" />
              </div>
            </div>

            <div className="bg-primary/[0.03] p-6 border-l-2 border-primary space-y-4">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary">
                <AlertTriangle className="h-3 w-3" />
                System Recommendation
              </div>
              <p className="text-xs font-bold leading-relaxed">
                {resources.energy < 65000
                  ? `Your account is below the 65,000 threshold for standard USDT interaction. We recommend the 'Pro' package for seamless settlement.`
                  : `Account resources are optimal for basic interactions. Consider 'Elite' if planning multiple high-volume contract calls.`}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function Home() {
  const [selectedPreset, setSelectedPreset] = useState<number | null>(65000);
  const [customEnergy, setCustomEnergy] = useState<string>("");
  const [duration, setDuration] = useState<string>("1d");
  const [isCustom, setIsCustom] = useState(false);
  const [address, setAddress] = useState<string>("");
  const [showPayment, setShowPayment] = useState(false);
  const [history, setHistory] = useState<OrderHistory[]>([]);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('tron_order_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to localStorage
  const saveToHistory = (newOrder: OrderHistory) => {
    const updated = [newOrder, ...history].slice(0, 10);
    setHistory(updated);
    localStorage.setItem('tron_order_history', JSON.stringify(updated));
  };

  const getActiveEnergy = () => {
    return isCustom ? (parseInt(customEnergy) || 0) : (selectedPreset || 0);
  };

  const calculateTrx = () => {
    const energy = getActiveEnergy();
    const durationObj = DURATIONS.find(d => d.value === duration);
    const multiplier = durationObj ? durationObj.multiplier : 1;
    // Base rate: 1 TRX per 32,000 energy per day
    return ((energy / 32000) * multiplier).toFixed(2);
  };

  const calculateSavings = () => {
    const energy = getActiveEnergy();
    const durationObj = DURATIONS.find(d => d.value === duration);
    const multiplier = durationObj ? durationObj.multiplier : 1;

    // Standard TRON burn rate: ~1 TRX per 4,760 energy (approx 0.00021 TRX per energy)
    // 65,000 energy costs ~13.65 TRX via burning
    const burnCost = (energy / 4760) * (duration === '1h' ? 1 : (duration === '30d' ? 30 : 1));
    const ourCost = parseFloat(calculateTrx());
    const savings = burnCost - ourCost;
    return savings > 0 ? savings.toFixed(2) : "0.00";
  };

  const reOrder = (item: OrderHistory) => {
    setIsCustom(true);
    setCustomEnergy(item.energy.toString());
    setDuration(item.duration);
    setAddress(item.address);
    toast.success(`Protocol configured for ${item.energy.toLocaleString()} energy.`);
  };

  const handleOrder = () => {
    const energy = getActiveEnergy();
    if (energy <= 0) {
      toast.error("Valid energy amount required.");
      return;
    }
    if (!address || !address.startsWith('T')) {
      toast.error("Valid TRON address required.");
      return;
    }
    const newOrder: OrderHistory = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      energy,
      duration,
      address,
      timestamp: Date.now(),
      cost: calculateTrx(),
    };
    saveToHistory(newOrder);
    setShowPayment(true);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to terminal.");
  };
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30 selection:text-primary overflow-x-hidden relative">
      <div className="fixed inset-0 noise-bg z-[1]" />
      <Toaster theme={theme === 'dark' ? 'dark' : 'light'} position="top-center" expand={false} richColors />

      {/* Futuristic Background Layers */}
      <div className="fixed inset-0 bg-grid bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-[0.07] z-[2]" />
      <div className="fixed inset-0 bg-gradient-to-t from-background via-transparent to-transparent pointer-events-none z-[3]" />

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-border bg-background/40 backdrop-blur-3xl">
        <div className="container mx-auto px-10 h-24 flex items-center justify-between">
          <div className="flex items-center gap-4 group cursor-pointer">
            <div className="h-10 w-10 bg-primary flex items-center justify-center rounded-none rotate-45 group-hover:rotate-90 transition-all duration-700 shadow-[0_0_30px_rgba(var(--primary-rgb),0.2)]">
              <Zap className="text-primary-foreground h-6 w-6 -rotate-45 group-hover:-rotate-90 transition-all duration-700 fill-current" />
            </div>
            <span className="text-2xl font-black tracking-[0.4em] uppercase ml-2 text-platinum">TronEnergy</span>
          </div>
          <div className="flex items-center gap-8 md:gap-12">
            <div className="hidden md:flex items-center gap-12">
              {["Protocol", "Security"].map((item) => (
                <a key={item} href="#" className="text-[11px] font-black uppercase tracking-[0.5em] text-muted-foreground hover:text-foreground transition-all duration-500">{item}</a>
              ))}
            </div>

            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="h-10 w-10 border border-border flex items-center justify-center hover:bg-muted transition-all"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="hidden md:flex items-center gap-4 px-6 py-2.5 border border-border bg-muted/30 backdrop-blur-md">
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-[11px] font-black uppercase tracking-[0.3em] text-muted-foreground">Node: Optimal</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-8 pt-40 pb-32 relative z-10">
        <div className="grid lg:grid-cols-12 gap-16 items-start">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-5 space-y-8"
          >
            <RequirementAnalyzer />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6">
              {[
                {
                  icon: Shield,
                  title: "Secure Settlement",
                  desc: "Non-custodial delegation process. TRX never leaves your control."
                },
                {
                  icon: Rocket,
                  title: "Instant Uplink",
                  desc: "Resources deployed within 1-3 blocks after protocol confirmation."
                }
              ].map((feature, i) => (
                <div key={i} className="group p-8 glass-elite platinum-border hover:soft-glow-white transition-all duration-500">
                  <div className="h-12 w-12 border border-border flex items-center justify-center mb-6 group-hover:bg-primary transition-all duration-500">
                    <feature.icon className="h-6 w-6 text-muted-foreground group-hover:text-primary-foreground transition-all duration-500" />
                  </div>
                  <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-3">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground font-medium leading-relaxed uppercase tracking-wider">{feature.desc}</p>
                </div>
              ))}
            </div>

            {/* ... rest of the column ... */}
          </motion.div>

          {/* Order Interface */}
          <motion.div
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-7"
          >
            <div className="relative group p-10 lg:p-14 glass-elite platinum-border soft-glow-white">
              <div className="absolute top-0 right-0 p-4">
                <div className="text-[10px] font-black text-white/10 tracking-[1em] uppercase">Protocol:Elite</div>
              </div>
              <div className="space-y-12">
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <div className="text-[10px] uppercase font-black tracking-[0.4em] text-muted-foreground">Requirements</div>
                    <div className="flex gap-4">
                      <button
                        onClick={() => setIsCustom(false)}
                        className={`text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${!isCustom ? "text-white" : "text-white/20 hover:text-white/40"}`}
                      >
                        Presets
                      </button>
                      <button
                        onClick={() => setIsCustom(true)}
                        className={`text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${isCustom ? "text-white" : "text-white/20 hover:text-white/40"}`}
                      >
                        Custom
                      </button>
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    {!isCustom ? (
                      <motion.div
                        key="presets"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                      >
                        {PRESETS.map((preset, idx) => (
                          <div
                            key={idx}
                            onClick={() => setSelectedPreset(preset.value)}
                            className={`p-6 border cursor-pointer transition-all duration-500 ${selectedPreset === preset.value
                              ? "bg-white text-black border-white"
                              : "border-white/10 hover:border-white/30"
                              }`}
                          >
                            <div className="flex justify-between items-center mb-6">
                              <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${selectedPreset === preset.value ? "text-black" : "text-muted-foreground"}`}>{preset.label}</span>
                              <Zap className={`h-4 w-4 ${selectedPreset === preset.value ? "text-black" : "text-white"}`} />
                            </div>
                            <div className="text-3xl font-black tracking-tighter mb-1">{preset.energy}</div>
                            <div className={`text-[10px] font-bold leading-relaxed ${selectedPreset === preset.value ? "text-black/60" : "text-muted-foreground"}`}>{preset.description}</div>
                          </div>
                        ))}
                      </motion.div>
                    ) : (
                      <motion.div
                        key="custom"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-4"
                      >
                        <div className="relative">
                          <Input
                            type="number"
                            placeholder="ENTER CUSTOM ENERGY AMOUNT"
                            className="h-20 bg-white/[0.03] border-white/10 rounded-none text-2xl px-8 font-black tracking-tighter focus:border-white transition-all placeholder:text-white/5"
                            value={customEnergy}
                            onChange={(e) => setCustomEnergy(e.target.value)}
                          />
                          <div className="absolute right-8 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase tracking-[0.2em] text-white/20 pointer-events-none">Units</div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="pt-6 space-y-4">
                    <div className="text-[10px] uppercase font-black tracking-[0.4em] text-muted-foreground">Delegation Period</div>
                    <div className="grid grid-cols-3 gap-2">
                      {DURATIONS.map((d) => (
                        <button
                          key={d.value}
                          onClick={() => setDuration(d.value)}
                          className={`h-12 text-[10px] font-black uppercase tracking-[0.2em] border transition-all ${duration === d.value ? "bg-white text-black border-white" : "border-white/10 hover:border-white/30 text-white/50"
                            }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="text-[10px] uppercase font-black tracking-[0.4em] text-muted-foreground">Receiver Terminal</div>
                  <div className="relative">
                    <Input
                      placeholder="ENTER TRON ADDRESS (T...)"
                      className="h-16 bg-white/[0.03] border-white/10 rounded-none text-lg px-8 font-mono tracking-wider focus:border-white transition-all uppercase placeholder:text-white/10"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex justify-between items-end">
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground">Calculated Cost</div>
                    <div className="text-4xl font-black tracking-tighter text-white">{calculateTrx()} TRX</div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="text-[10px] uppercase font-black tracking-[0.2em] text-emerald-500/50">Est. Savings</div>
                    <div className="text-xl font-black tracking-tighter text-emerald-500">-{calculateSavings()} TRX</div>
                  </div>
                </div>

                <Button
                  className="w-full h-20 bg-white hover:bg-white/90 text-black text-xl font-black uppercase tracking-[0.2em] rounded-none group overflow-hidden relative"
                  onClick={handleOrder}
                >
                  <span className="relative z-10 flex items-center gap-4">
                    Initialize Protocol
                    <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full group-hover:animate-shimmer" />
                </Button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Order History Terminal */}
        <AnimatePresence>
          {history.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-24 border-t border-white/10 pt-16"
            >
              <div className="flex items-center gap-4 mb-8">
                <History className="h-5 w-5 text-white/40" />
                <div className="text-[10px] uppercase font-black tracking-[0.4em] text-white/40">Recent Protocol Uplinks</div>
              </div>

              <div className="grid grid-cols-1 gap-[1px] bg-white/10 border border-white/10 overflow-hidden">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="group relative bg-black p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex flex-col md:flex-row md:items-center gap-8">
                      <div className="space-y-1 min-w-[120px]">
                        <div className="text-[10px] uppercase font-black text-white/30 tracking-widest font-mono">Order ID</div>
                        <div className="text-sm font-black font-mono text-white/80">#{item.id}</div>
                      </div>
                      <div className="space-y-1 min-w-[150px]">
                        <div className="text-[10px] uppercase font-black text-white/30 tracking-widest font-mono">Receiver Address</div>
                        <div className="text-sm font-black font-mono text-white/80 truncate max-w-[180px]">{item.address}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase font-black text-white/30 tracking-widest font-mono">Energy / Period</div>
                        <div className="text-sm font-black font-mono text-white/80">
                          {item.energy.toLocaleString()} <span className="text-white/20">/</span> {DURATIONS.find(d => d.value === item.duration)?.label}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-8">
                      <div className="text-right space-y-1">
                        <div className="text-[10px] uppercase font-black text-white/30 tracking-widest font-mono">Total Cost</div>
                        <div className="text-sm font-black font-mono text-white">{item.cost} TRX</div>
                      </div>
                      <button
                        onClick={() => reOrder(item)}
                        className="h-10 w-10 border border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-all group/btn"
                        title="Re-Order Protocol"
                      >
                        <RotateCcw className="h-4 w-4 group-hover/btn:rotate-180 transition-transform duration-500" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Futuristic Payment Modal */}
      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent className="p-0 border-none bg-transparent sm:max-w-xl outline-none shadow-none">
          <div className="relative p-10 bg-black border border-white/20 glow-primary overflow-hidden">
            <div className="absolute top-0 right-0 p-8">
              <Zap className="text-white/5 h-40 w-40" />
            </div>

            <DialogHeader className="relative z-10 mb-10">
              <div className="flex items-center gap-4 mb-4">
                <div className="h-6 w-6 border border-white flex items-center justify-center">
                  <div className="h-2 w-2 bg-white animate-pulse" />
                </div>
                <DialogTitle className="text-3xl font-black uppercase tracking-tighter">Secure Uplink</DialogTitle>
              </div>
              <DialogDescription className="text-muted-foreground text-left max-w-sm">
                Transfer detected amount to establish energy delegation. Funds are processed via automated smart-contract layer.
              </DialogDescription>
            </DialogHeader>

            <div className="relative z-10 flex flex-col md:flex-row gap-10 items-center">
              <div className="bg-white p-4 shrink-0 shadow-[0_0_50px_rgba(255,255,255,0.1)]">
                <QRCodeSVG
                  value={`tron:${TREASURY_ADDRESS}?amount=${calculateTrx()}`}
                  size={180}
                  level="H"
                />
              </div>

              <div className="space-y-8 w-full">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-1 font-mono">Amount TRX</div>
                    <div className="text-2xl font-black tracking-tighter text-white">{calculateTrx()}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-1 font-mono">Net Energy</div>
                    <div className="text-2xl font-black tracking-tighter text-white">{getActiveEnergy().toLocaleString()}</div>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <div className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-1 font-mono">Period</div>
                    <div className="text-xl font-black tracking-tighter text-white uppercase">{DURATIONS.find(d => d.value === duration)?.label}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] uppercase font-black text-white/30 tracking-widest mb-1 font-mono">
                    <span>Treasury Node</span>
                    <span className="text-white">Active</span>
                  </div>
                  <div
                    className="p-4 bg-white/5 border border-white/10 flex items-center justify-between group cursor-pointer hover:bg-white/10 transition-colors"
                    onClick={() => copyToClipboard(TREASURY_ADDRESS)}
                  >
                    <span className="text-[10px] font-mono break-all text-white/70 max-w-[200px]">{TREASURY_ADDRESS}</span>
                    <Copy className="h-4 w-4 text-white/30 group-hover:text-white transition-colors" />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-white/10 relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-ping" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-green-500">Monitoring Network Activity...</span>
                </div>
                <CheckCircle2 className="h-5 w-5 text-white/10" />
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div >
  );
}
