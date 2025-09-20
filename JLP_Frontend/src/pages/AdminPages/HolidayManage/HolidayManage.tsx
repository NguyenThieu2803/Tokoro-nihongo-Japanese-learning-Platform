"use client";

import { useState } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../components/ui/tabs";
import RecurringHolidayTab from "../HolidayManage/RecurringHolidayTab";
import FixedHolidayTab from "../HolidayManage/FixedHolidayTab";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/Card";
import { Calendar, CalendarDays, CalendarRange } from "lucide-react";
import { Badge } from "../../../components/ui/badge";

const HolidayManage = () => {
  const [activeTab, setActiveTab] = useState("recurring");

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <Card className="mb-6 border-0 h-14 shadow-sm">
        <CardHeader className="pb-3 h-5 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <CalendarDays className="h-6 w-6 text-blue-600" />
            </div>
            <CardTitle className=" font-bold text-gray-800">
              HOLIDATE MANAGEMENT
            </CardTitle>
          </div>
          <Badge
            variant="outline"
            className="px-3 py-1 bg-blue-50 text-blue-600 border-blue-200"
          >
            {activeTab === "recurring"
              ? "Recurring Holidays"
              : "Fixed Holidays"}
          </Badge>
        </CardHeader>
      </Card>

      <Card className="border border-gray-100 shadow-sm">
        <CardContent className="p-0">
          <Tabs
            defaultValue="recurring"
            className="w-full"
            onValueChange={setActiveTab}
          >
            <TabsList className="grid w-full grid-cols-2 rounded-none border-b bg-gray-50/80">
              <TabsTrigger
                value="recurring"
                className="data-[state=active]:bg-white data-[state=active]:shadow-none rounded-none py-3 "
              >
                <div className="flex items-center gap-2">
                  <CalendarRange className="h-4 w-4" />
                  <span>Recurring Holidays</span>
                </div>
              </TabsTrigger>
              <TabsTrigger
                value="fixed"
                className="data-[state=active]:bg-white data-[state=active]:shadow-none rounded-none py-3 "
              >
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Fixed Holidays</span>
                </div>
              </TabsTrigger>
            </TabsList>
            <TabsContent value="recurring" className="p-6 bg-white">
              <RecurringHolidayTab />
            </TabsContent>
            <TabsContent value="fixed" className="p-6 bg-white">
              <FixedHolidayTab />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default HolidayManage;
