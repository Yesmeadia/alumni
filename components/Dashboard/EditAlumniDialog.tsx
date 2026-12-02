'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { AlumniData, GENDER_OPTIONS } from '@/lib/types';
import { Icon } from '@/components/ui/icon';

interface EditAlumniDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  alumni: (AlumniData & { id: string }) | null;
  onSave: (id: string, data: Partial<AlumniData>) => Promise<void>;
}

const EditAlumniDialog: React.FC<EditAlumniDialogProps> = ({
  isOpen,
  onOpenChange,
  alumni,
  onSave,
}) => {
  const [formData, setFormData] = useState<Partial<AlumniData>>({});
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');

  useEffect(() => {
    if (alumni) {
      const { id: _ignored, ...rest } = alumni;
      setFormData(rest);
    }
  }, [alumni, isOpen]);

  const handleChange = (field: keyof AlumniData, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const inputValue = (val: any) => {
    if (Array.isArray(val)) return val.join(', ');
    return val || '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alumni?.id) return;
    setLoading(true);
    try {
      await onSave(alumni.id, formData);
      onOpenChange(false);
    } catch (error) {
      console.error('Update failed', error);
    } finally {
      setLoading(false);
    }
  };

  if (!alumni) return null;

  const inputClass =
    'h-10 rounded-xl border-[#E5E7EB] bg-[#FAFBFF] text-sm text-[#1D1E20] focus:bg-white focus:border-[#2a1b63]';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        data-lenis-prevent
        className="sm:max-w-[760px] w-[95vw] p-0 gap-0 overflow-hidden border border-[#E5E7EB] shadow-2xl bg-white rounded-[20px] max-h-[90vh] flex flex-col"
      >
        <DialogTitle className="sr-only">Edit Alumni Profile</DialogTitle>
        <DialogDescription className="sr-only">
          Update database records for {alumni.fullName}
        </DialogDescription>

        <div className="h-1.5 w-full bg-[#2a1b63] shrink-0" />

        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base text-[#1D1E20] truncate">Edit Alumni Profile</h2>
            <p className="text-xs text-[#8A8F98] truncate mt-0.5">{alumni.fullName}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            aria-label="Close dialog"
            className="h-9 w-9 p-0 rounded-xl text-[#5F6368] hover:bg-[#F3F0FA]"
          >
            <Icon name="close" className="text-[20px]" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="flex-1 min-h-0 flex flex-col"
          >
            <div className="px-6 py-3 bg-white border-b border-[#E5E7EB] shrink-0">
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
                  value="social"
                  className="rounded-lg text-xs data-[state=active]:bg-white data-[state=active]:text-[#2a1b63] data-[state=active]:shadow-xs"
                >
                  Social &amp; Status
                </TabsTrigger>
              </TabsList>
            </div>

            <div
              data-lenis-prevent
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6"
            >
              <TabsContent value="personal" className="mt-0 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Full Name</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.fullName)}
                      onChange={(e) => handleChange('fullName', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Gender</Label>
                    <Select
                      value={formData.gender || ''}
                      onValueChange={(val) => handleChange('gender', val)}
                    >
                      <SelectTrigger className={inputClass}>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        {GENDER_OPTIONS.map((g) => (
                          <SelectItem key={g} value={g}>
                            {g}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                    <Label className="text-xs text-[#5F6368]">City / Place</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.place)}
                      onChange={(e) => handleChange('place', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">District</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.district)}
                      onChange={(e) => handleChange('district', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">State</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.state)}
                      onChange={(e) => handleChange('state', e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1.5">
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

              <TabsContent value="education" className="mt-0 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">School Attended</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.schoolAttended)}
                      onChange={(e) => handleChange('schoolAttended', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Pass-out Year</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.yearOfGraduation)}
                      onChange={(e) => handleChange('yearOfGraduation', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Last Class Attended</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.lastClassAttended)}
                      onChange={(e) => handleChange('lastClassAttended', e.target.value)}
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
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Additional Qualification</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.additionalQualification)}
                      onChange={(e) => handleChange('additionalQualification', e.target.value)}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="professional" className="mt-0 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Industry</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.industry)}
                      onChange={(e) => handleChange('industry', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Years of Experience</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.yearsOfExperience)}
                      onChange={(e) => handleChange('yearsOfExperience', e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1.5">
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

              <TabsContent value="social" className="mt-0 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">LinkedIn</Label>
                    <Input
                      className={inputClass}
                      value={inputValue(formData.linkedinLink)}
                      onChange={(e) => handleChange('linkedinLink', e.target.value)}
                    />
                  </div>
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
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label className="text-xs text-[#5F6368]">Message to Teacher</Label>
                    <Textarea
                      rows={3}
                      className="rounded-xl border-[#E5E7EB] bg-[#FAFBFF] text-sm text-[#1D1E20] focus:bg-white focus:border-[#2a1b63]"
                      value={inputValue(formData.messageToTeacher)}
                      onChange={(e) => handleChange('messageToTeacher', e.target.value)}
                    />
                  </div>
                </div>
              </TabsContent>
            </div>

            <div className="px-6 py-4 bg-[#FAFBFF] border-t border-[#E5E7EB] flex items-center justify-end gap-2.5 shrink-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="h-10 px-4 rounded-xl border-[#E5E7EB] bg-white text-xs text-[#1D1E20]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="h-10 px-5 rounded-xl bg-[#2a1b63] hover:bg-[#2a1b63]/90 text-xs text-white"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </Tabs>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditAlumniDialog;
