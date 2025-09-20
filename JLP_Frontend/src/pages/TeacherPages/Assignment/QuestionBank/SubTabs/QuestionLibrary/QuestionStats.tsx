import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../../../../components/ui/Card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../../../components/ui/select";
import { Book, GraduationCap, Headphones } from "lucide-react";
import { getQuestionStats } from "../../../../../../apis/teacherPortalApis";
interface StatsData {
  [key: string]: {
    [level: string]: number;
  };
}

interface QuestionStatsProps {
  refreshTrigger?: number; // Add refreshTrigger prop
}

export function QuestionStats({ refreshTrigger = 0 }: QuestionStatsProps) {
  const [statsData, setStatsData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [vocabularyLevel, setVocabularyLevel] = useState("all");
  const [grammarLevel, setGrammarLevel] = useState("all");
  const [listeningLevel, setListeningLevel] = useState("all");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await getQuestionStats();
        if (response.success) {
          // Chuyển đổi dữ liệu từ API response sang format StatsData
          const formattedData: StatsData = {
            Vocabulary: response.result.vocabulary[0],
            Grammar: response.result.grammar[0],
            Listening: response.result.listening[0],
          };
          setStatsData(formattedData);
        } else {
          setError(response.message || "Failed to fetch stats");
        }
      } catch (err) {
        setError("An error occurred while fetching stats");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [refreshTrigger]); // Add refreshTrigger to dependencies

  // Calculate total or get specific level count
  const getCount = (type: string, level: string) => {
    if (!statsData || !statsData[type]) return 0;

    if (level === "all") {
      // Sum all levels
      return Object.values(statsData[type]).reduce(
        (sum, count) => sum + count,
        0
      );
    }

    // Return specific level count
    return statsData[type][level] || 0;
  };

  if (loading) {
    return (
      <div className="text-center py-3">Loading question statistics...</div>
    );
  }

  if (error) {
    return <div className="text-center py-3 text-red-500">Error: {error}</div>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-3 mb-4">
      {/* Vocabulary Card */}
      <Card className="border-l-4 border-l-indigo-500 overflow-hidden relative group transition-all duration-300 hover:shadow-md">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-50 to-transparent opacity-50"></div>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
          <CardTitle className="text-sm font-medium text-indigo-700">
            Vocabulary
          </CardTitle>
          <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center">
            <Book className="h-4 w-4 text-indigo-600" />
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="flex justify-between items-center mb-2">
            <div className="text-3xl font-bold text-indigo-700">
              {getCount("Vocabulary", vocabularyLevel)}
            </div>
            <Select value={vocabularyLevel} onValueChange={setVocabularyLevel}>
              <SelectTrigger className="w-[80px]">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="n1">N1</SelectItem>
                <SelectItem value="n2">N2</SelectItem>
                <SelectItem value="n3">N3</SelectItem>
                <SelectItem value="n4">N4</SelectItem>
                <SelectItem value="n5">N5</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <p className="text-xs text-indigo-600">
            {vocabularyLevel === "all"
              ? "Total vocabulary questions"
              : `${vocabularyLevel.toUpperCase()} vocabulary questions`}
          </p>
        </CardContent>
      </Card>

      {/* Grammar Card */}
      <Card className="border-l-4 border-l-purple-500 overflow-hidden relative group transition-all duration-300 hover:shadow-md">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-50 to-transparent opacity-50"></div>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
          <CardTitle className="text-sm font-medium text-purple-700">
            Grammar
          </CardTitle>
          <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
            <GraduationCap className="h-4 w-4 text-purple-600" />
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="flex justify-between items-center mb-2">
            <div className="text-3xl font-bold text-purple-700">
              {getCount("Grammar", grammarLevel)}
            </div>
            <Select value={grammarLevel} onValueChange={setGrammarLevel}>
              <SelectTrigger className="w-[80px]">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="n1">N1</SelectItem>
                <SelectItem value="n2">N2</SelectItem>
                <SelectItem value="n3">N3</SelectItem>
                <SelectItem value="n4">N4</SelectItem>
                <SelectItem value="n5">N5</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <p className="text-xs text-purple-600">
            {grammarLevel === "all"
              ? "Total grammar questions"
              : `${grammarLevel.toUpperCase()} grammar questions`}
          </p>
        </CardContent>
      </Card>

      {/* Listening Card */}
      <Card className="border-l-4 border-l-cyan-500 overflow-hidden relative group transition-all duration-300 hover:shadow-md">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-50 to-transparent opacity-50"></div>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
          <CardTitle className="text-sm font-medium text-cyan-700">
            Listening
          </CardTitle>
          <div className="h-8 w-8 rounded-full bg-cyan-100 flex items-center justify-center">
            <Headphones className="h-4 w-4 text-cyan-600" />
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="flex justify-between items-center mb-2">
            <div className="text-3xl font-bold text-cyan-700">
              {getCount("Listening", listeningLevel)}
            </div>
            <Select value={listeningLevel} onValueChange={setListeningLevel}>
              <SelectTrigger className="w-[80px]">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="n1">N1</SelectItem>
                <SelectItem value="n2">N2</SelectItem>
                <SelectItem value="n3">N3</SelectItem>
                <SelectItem value="n4">N4</SelectItem>
                <SelectItem value="n5">N5</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <p className="text-xs text-cyan-600">
            {listeningLevel === "all"
              ? "Total listening questions"
              : `${listeningLevel.toUpperCase()} listening questions`}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
