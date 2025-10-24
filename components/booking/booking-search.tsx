"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { CalendarIcon, Clock, Users } from "lucide-react";

export function BookingSearch() {
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState<string>();
  const [partySize, setPartySize] = useState<string>();

  const handleSearch = () => {
    if (!date || !time || !partySize) {
      alert("Please select date, time, and party size");
      return;
    }

    // Navigate to availability page with search params
    const searchParams = new URLSearchParams({
      date: format(date, "yyyy-MM-dd"),
      time,
      partySize,
    });

    window.location.href = `/booking/availability?${searchParams.toString()}`;
  };

  // Generate time slots (every 30 minutes from 5 PM to 10:30 PM)
  const timeSlots = [];
  for (let hour = 17; hour <= 22; hour++) {
    for (let minute of [0, 30]) {
      if (hour === 22 && minute === 30) continue;
      const h = hour > 12 ? hour - 12 : hour;
      const period = hour >= 12 ? "PM" : "AM";
      const timeValue = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
      const timeLabel = `${h}:${minute.toString().padStart(2, "0")} ${period}`;
      timeSlots.push({ value: timeValue, label: timeLabel });
    }
  }

  return (
    <Card className="border-border bg-dark-surface">
      <CardHeader>
        <CardTitle className="text-2xl text-golden">Find a Table</CardTitle>
        <CardDescription>Select your preferred date, time, and party size</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-3">
          {/* Date Picker */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Date</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : "Select date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Time Picker */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Time</label>
            <Select value={time} onValueChange={setTime}>
              <SelectTrigger>
                <div className="flex items-center">
                  <Clock className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Select time" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {timeSlots.map((slot) => (
                  <SelectItem key={slot.value} value={slot.value}>
                    {slot.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Party Size */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Party Size</label>
            <Select value={partySize} onValueChange={setPartySize}>
              <SelectTrigger>
                <div className="flex items-center">
                  <Users className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Select size" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((size) => (
                  <SelectItem key={size} value={size.toString()}>
                    {size} {size === 1 ? "Guest" : "Guests"}
                  </SelectItem>
                ))}
                <SelectItem value="10+">10+ Guests</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Search Button */}
        <Button
          onClick={handleSearch}
          className="mt-6 w-full bg-golden text-dark-bg hover:bg-golden-dark"
          size="lg"
        >
          Find Available Tables
        </Button>
      </CardContent>
    </Card>
  );
}
