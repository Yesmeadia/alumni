'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ref, onValue, update } from 'firebase/database';
import { database } from '@/lib/firebase';
import { AlumniData } from '@/lib/types';
import { sanitizeText, sanitizeMultilineText } from '@/lib/security';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function EditAlumniPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [formData, setFormData] = useState<Partial<AlumniData>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');

  useEffect(() => {
    const safeId = typeof id === 'string' ? id.trim() : '';
    if (!safeId || safeId.includes('/') || safeId.includes('..')) {
      setLoading(false);
      return;
    }
    const alumniRef = ref(database, `alumni/${safeId}`);
    const unsubscribe = onValue(
      alumniRef,
      (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const { id: _ignored, ...rest } = data as AlumniData;
          setFormData(rest);
        }
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [id]);

  const handleChange = (field: keyof AlumniData, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const inputValue = (val: any) => {
    if (Array.isArray(val)) return val.join(', ');
    return val || '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const safeId = typeof id === 'string' ? id.trim() : '';
    if (!safeId || safeId.includes('/') || safeId.includes('..')) {
      alert('Invalid alumni record ID');
      return;
    }
    setSaving(true);
    try {
      const { id: _ignored, ...raw } = formData as any;
      const sanitized: Record<string, any> = {};
      Object.entries(raw).forEach(([key, val]) => {
        if (typeof val === 'string') {
          sanitized[key] =
            key === 'address' || key === 'messageToTeacher' || key === 'professionalInterests'
              ? sanitizeMultilineText(val, 1500)
              : sanitizeText(val, 300);
        } else if (Array.isArray(val)) {
          sanitized[key] = val.map((v) => sanitizeText(v, 80)).filter(Boolean);
        } else if (typeof val === 'number' || typeof val === 'boolean') {
          sanitized[key] = val;
        }
      });
      await update(ref(database, `alumni/${safeId}`), {
        ...sanitized,
        updatedAt: Date.now(),
      });
      router.back();
    } catch (error) {
      console.error('Update failed', error);
      alert('Failed to update record');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'h-10 rounded-xl border-[#E5E7EB] bg-[#FAFBFF] text-sm text-[#1D1E20] focus:bg-white focus:border-[#2a1b63]';

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-12">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-2 border-[#2a1b63]/20 border-t-[#2a1b63] animate-spin" />
          <p className="text-sm text-[#5F6368]">Loading alumni profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1000px] w-full mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl text-[#1D1E20] tracking-tight">Edit Alumni</h1>
          <p className="text-sm text-[#5F6368] mt-1">
            Update registration record {id ? `(${id.slice(0, 10)})` : ''}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          className="h-10 px-4 rounded-xl border-[#E5E7EB] bg-white text-[#1D1E20] hover:bg-[#F3F0FA] hover:text-[#2a1b63] self-start sm:self-center"
        >
          Back
        </Button>
      </div>

      <Card className="bg-white border border-[#E5E7EB] rounded-[18px] shadow-[0_4px_20px_-4px_rgba(29,30,32,0.05)] overflow-hidden">
        <form onSubmit={handleSubmit}>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <CardHeader className="px-6 py-5 border-b border-[#E5E7EB] space-y-4">
              <div>
                <CardTitle className="text-base text-[#1D1E20]">
                  {formData.fullName || 'Alumni Profile'}
                </CardTitle>
                <CardDescription className="text-xs text-[#8A8F98] mt-0.5">
                  Review and update details across each section below
                </CardDescription>
              </div>
              <TabsList className="bg-[#FAFBFF] border border-[#E5E7EB] p-1 rounded-xl w-full grid grid-cols-4 h-10">
                <TabsTrigger
                  value="personal"
                  className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:text-[#2a1b63] data-[state=active]:shadow-xs"
                >
                  Personal
                </TabsTrigger>
                <TabsTrigger
                  value="education"
                  className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:text-[#2a1b63] data-[state=active]:shadow-xs"
                >
                  Education
                </TabsTrigger>
                <TabsTrigger
                  value="professional"
                  className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:text-[#2a1b63] data-[state=active]:shadow-xs"
                >
                  Career
                </TabsTrigger>
                <TabsTrigger
                  value="status"
                  className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:text-[#2a1b63] data-[state=active]:shadow-xs"
                >
                  Status
                </TabsTrigger>
              </TabsList>
            </CardHeader>

            <CardContent className="p-6">
              <TabsContent value="personal" className="mt-0 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Full Name</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.fullName)}
                      onChange={(e) => handleChange('fullName', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Email Address</Label>
                    <Input
                      type="email"
                      className={inputClass}
                      value={inputValue(formData.email)}
                      onChange={(e) => handleChange('email', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Mobile Number</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.mobileNumber)}
                      onChange={(e) => handleChange('mobileNumber', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">WhatsApp Number</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.whatsappNumber)}
                      onChange={(e) => handleChange('whatsappNumber', e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Address</Label>
                    <Textarea
                      rows={3}
                      className="rounded-xl border-[#E5E7EB] bg-[#FAFBFF] text-sm text-[#1D1E20] focus:bg-white focus:border-[#2a1b63]"
                      value={inputValue(formData.address)}
                      onChange={(e) => handleChange('address', e.target.value)}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="education" className="mt-0 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">School Attended</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.schoolAttended)}
                      onChange={(e) => handleChange('schoolAttended', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Batch / Pass-out Year</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.yearOfGraduation)}
                      onChange={(e) => handleChange('yearOfGraduation', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Highest Qualification</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.qualification)}
                      onChange={(e) => handleChange('qualification', e.target.value)}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="professional" className="mt-0 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Current Job Title</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.currentJobTitle)}
                      onChange={(e) => handleChange('currentJobTitle', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Company / Organization</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.companyName)}
                      onChange={(e) => handleChange('companyName', e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Areas of Expertise</Label>
                    <Textarea
                      rows={3}
                      className="rounded-xl border-[#E5E7EB] bg-[#FAFBFF] text-sm text-[#1D1E20] focus:bg-white focus:border-[#2a1b63]"
                      value={inputValue(formData.areasOfExpertise)}
                      onChange={(e) => handleChange('areasOfExpertise', e.target.value)}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="status" className="mt-0 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Verification Status</Label>
                    <Select
                      value={formData.status || 'pending'}
                      onValueChange={(val) => handleChange('status', val as any)}
                    >
                      <SelectTrigger className={inputClass}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </TabsContent>
            </CardContent>

            <div className="px-6 py-4 bg-[#FAFBFF] border-t border-[#E5E7EB] flex items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                className="h-10 px-4 rounded-xl border-[#E5E7EB] bg-white text-xs text-[#1D1E20]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="h-10 px-5 rounded-xl bg-[#2a1b63] hover:bg-[#2a1b63]/90 text-xs text-white"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </Tabs>
        </form>
      </Card>
    </div>
  );
}
