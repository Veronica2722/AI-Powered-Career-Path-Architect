import React, { useState, useEffect } from 'react';
import {
  FiTrendingUp,
  FiBarChart2,
  FiActivity,
  FiCalendar,
  FiDownload,
  FiShare2,
  FiAward,
  FiTarget,
  FiClock,
  FiCheckCircle,
  FiBookOpen,
  FiZap,
} from 'react-icons/fi';
import { HiOutlineSparkles } from 'react-icons/hi';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';
import { useAuth } from '../hooks/useAuth.jsx';
import { userService } from '../services/userService.js';
import { roadmapService } from '../services/roadmapService.js';
import { aiService } from '../services/api.js';
import LoadingSpinner from '../components/common/LoadingSpinner';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import toast from 'react-hot-toast';

const AnalyticsPage = () => {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState('30');
  const [isLoading, setIsLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    summary: {
      totalLearningHours: 0,
      completedCourses: 0,
      skillsMastered: 0,
      certificatesEarned: 0,
      projectsCompleted: 0,
      networkingEvents: 0,
    },
    trends: {
      weeklyGrowth: 0,
      monthlyGrowth: 0,
      yearlyGrowth: 0,
    },
    goals: {
      achieved: 0,
      inProgress: 0,
      atRisk: 0,
      total: 0,
    },
    recommendations: [],
  });
  
  const [skillData, setSkillData] = useState([]);
  const [progressData, setProgressData] = useState([]);
  const [activityData, setActivityData] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [distributionData, setDistributionData] = useState([]);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const normalizeData = (data) => {
    if (Array.isArray(data)) return data;
    if (data?.results && Array.isArray(data.results)) return data.results;
    if (data?.data && Array.isArray(data.data)) return data.data;
    return [];
  };

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      
      // Load real data from database
      const skillsResponse = await userService.getSkills();
      const goalsResponse = await userService.getCareerGoals();
      const roadmapsResponse = await roadmapService.getRoadmaps();
      
      // Normalize all data to arrays
      const skills = normalizeData(skillsResponse);
      const goals = normalizeData(goalsResponse);
      const roadmaps = normalizeData(roadmapsResponse);
      
      console.log('Analytics data loaded:', { skills, goals, roadmaps });
      
      // Calculate real analytics
      const calculated = calculateAnalytics(skills, goals, roadmaps);
      setAnalytics(calculated);
      
      // Generate chart data
      generateSkillData(skills);
      generateProgressData(roadmaps);
      generateActivityData(roadmaps);
      generateDistributionData(roadmaps, skills, goals);
      generateMilestones(roadmaps, skills);
      
    } catch (error) {
      console.error('Error loading analytics:', error);
      toast.error('Failed to load analytics');
      
      // Set empty data on error
      setSkillData([]);
      setProgressData([]);
      setActivityData([]);
      setDistributionData([]);
      setMilestones([]);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateAnalytics = (skills, goals, roadmaps) => {
    // Ensure arrays
    const skillsArray = Array.isArray(skills) ? skills : [];
    const goalsArray = Array.isArray(goals) ? goals : [];
    const roadmapsArray = Array.isArray(roadmaps) ? roadmaps : [];

    // Calculate total learning hours from roadmaps
    const totalLearningHours = roadmapsArray.reduce((acc, roadmap) => {
      const steps = roadmap.steps || [];
      return acc + steps.reduce((sum, step) => 
        sum + (step.estimated_duration_hours || 0), 0
      );
    }, 0);

    // Calculate skills mastered (expert or advanced)
    const skillsMastered = skillsArray.filter(s => 
      s.proficiency_level === 'expert' || s.proficiency_level === 'advanced'
    ).length;

    // Calculate completed roadmaps/courses
    const completedCourses = roadmapsArray.filter(r => r.is_completed).length;

    // Calculate projects completed
    const projectsCompleted = roadmapsArray.filter(r => 
      r.type === 'project' && r.is_completed
    ).length;

    // Goal progress
    const goalsAchieved = goalsArray.filter(g => g.is_completed).length;
    const goalsInProgress = goalsArray.filter(g => g.is_active && !g.is_completed).length;

    // Generate AI-powered recommendations based on actual data
    const recommendations = generateAIRecommendations(skillsArray, goalsArray, roadmapsArray);

    return {
      summary: {
        totalLearningHours,
        completedCourses,
        skillsMastered,
        certificatesEarned: 0,
        projectsCompleted,
        networkingEvents: 0,
      },
      trends: {
        weeklyGrowth: calculateGrowth(roadmapsArray, 7),
        monthlyGrowth: calculateGrowth(roadmapsArray, 30),
        yearlyGrowth: calculateGrowth(roadmapsArray, 365),
      },
      goals: {
        achieved: goalsAchieved,
        inProgress: goalsInProgress,
        atRisk: calculateAtRiskGoals(goalsArray),
        total: goalsArray.length,
      },
      recommendations,
    };
  };

  const generateAIRecommendations = (skills, goals, roadmaps) => {
    const recommendations = [];

    // Skill-based recommendations
    if (skills.length === 0) {
      recommendations.push({
        type: 'skill',
        priority: 'high',
        text: 'Add your first skill to start tracking your professional growth',
        action: '/skills'
      });
    } else {
      const beginnerSkills = skills.filter(s => s.proficiency_level === 'beginner').length;
      const intermediateSkills = skills.filter(s => s.proficiency_level === 'intermediate').length;
      const advancedSkills = skills.filter(s => s.proficiency_level === 'advanced').length;
      const expertSkills = skills.filter(s => s.proficiency_level === 'expert').length;

      if (beginnerSkills > advancedSkills + expertSkills) {
        recommendations.push({
          type: 'skill',
          priority: 'medium',
          text: `You have ${beginnerSkills} beginner-level skills. Focus on advancing them to intermediate level`,
          action: '/skills'
        });
      }

      if (advancedSkills > 0 && expertSkills === 0) {
        recommendations.push({
          type: 'skill',
          priority: 'high',
          text: `You have ${advancedSkills} advanced skills ready to be mastered. Aim for expert level!`,
          action: '/skills'
        });
      }

      // Suggest new skills based on goals
      if (goals.length > 0) {
        const targetRole = goals[0].target_role?.toLowerCase() || '';
        const hasReact = skills.some(s => s.skill_name.toLowerCase().includes('react'));
        const hasPython = skills.some(s => s.skill_name.toLowerCase().includes('python'));
        const hasAWS = skills.some(s => s.skill_name.toLowerCase().includes('aws'));

        if (targetRole.includes('frontend') || targetRole.includes('full stack')) {
          if (!hasReact) {
            recommendations.push({
              type: 'skill',
              priority: 'high',
              text: 'React.js is essential for your target role. Consider adding it to your skills',
              action: '/skills'
            });
          }
        }

        if (targetRole.includes('data') || targetRole.includes('backend')) {
          if (!hasPython) {
            recommendations.push({
              type: 'skill',
              priority: 'high',
              text: 'Python is highly valued for your target role. Add it to your skills',
              action: '/skills'
            });
          }
        }

        if (targetRole.includes('devops') || targetRole.includes('cloud')) {
          if (!hasAWS) {
            recommendations.push({
              type: 'skill',
              priority: 'high',
              text: 'AWS certification would significantly boost your career prospects',
              action: '/learning'
            });
          }
        }
      }
    }

    // Goal-based recommendations
    if (goals.length === 0) {
      recommendations.push({
        type: 'goal',
        priority: 'high',
        text: 'Set your first career goal to get personalized insights and recommendations',
        action: '/goals'
      });
    } else {
      const activeGoals = goals.filter(g => g.is_active && !g.is_completed).length;
      if (activeGoals > 3) {
        recommendations.push({
          type: 'goal',
          priority: 'medium',
          text: `You have ${activeGoals} active goals. Focus on completing them one at a time`,
          action: '/goals'
        });
      }

      // Check if goals have required skills
      goals.forEach(goal => {
        const requiredSkills = goal.required_skills || [];
        const missingSkills = requiredSkills.filter(req => 
          !skills.some(s => s.skill_name.toLowerCase().includes(req.toLowerCase()))
        );

        if (missingSkills.length > 0) {
          recommendations.push({
            type: 'goal',
            priority: 'high',
            text: `For your goal "${goal.target_role}", you need: ${missingSkills.slice(0, 3).join(', ')}`,
            action: '/learning'
          });
        }
      });
    }

    // Roadmap-based recommendations
    if (roadmaps.length === 0) {
      recommendations.push({
        type: 'roadmap',
        priority: 'high',
        text: 'Create your first career roadmap to plan your journey',
        action: '/roadmap?generate=true'
      });
    } else {
      const completedCount = roadmaps.filter(r => r.is_completed).length;
      const inProgressCount = roadmaps.filter(r => !r.is_completed).length;

      if (completedCount === 0 && roadmaps.length > 0) {
        recommendations.push({
          type: 'roadmap',
          priority: 'medium',
          text: 'You have started roadmaps but haven\'t completed any yet. Keep going!',
          action: '/roadmap'
        });
      }

      if (inProgressCount > 3) {
        recommendations.push({
          type: 'roadmap',
          priority: 'low',
          text: `You have ${inProgressCount} roadmaps in progress. Consider focusing on 1-2 at a time`,
          action: '/roadmap'
        });
      }

      // Check roadmap progress
      roadmaps.forEach(roadmap => {
        if (roadmap.completion_percentage > 75 && !roadmap.is_completed) {
          recommendations.push({
            type: 'roadmap',
            priority: 'high',
            text: `You're almost there! "${roadmap.title}" is ${roadmap.completion_percentage.toFixed(0)}% complete`,
            action: `/roadmap/${roadmap.id}`
          });
        }
      });
    }

    // Learning recommendations
    const totalLearningHours = roadmaps.reduce((acc, r) => 
      acc + (r.steps?.reduce((sum, s) => sum + (s.estimated_duration_hours || 0), 0) || 0), 0
    );

    if (totalLearningHours > 0 && totalLearningHours < 100) {
      recommendations.push({
        type: 'learning',
        priority: 'medium',
        text: `You've invested ${totalLearningHours} hours in learning. Aim for 100+ hours to build expertise`,
        action: '/learning'
      });
    }

    if (totalLearningHours > 500) {
      recommendations.push({
        type: 'learning',
        priority: 'low',
        text: `Amazing dedication! ${totalLearningHours} hours of learning. Time to apply your skills`,
        action: '/jobs'
      });
    }

    // Sort recommendations by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  };

  const calculateAtRiskGoals = (goals) => {
    const now = new Date();
    return goals.filter(g => {
      if (!g.is_active || g.is_completed || !g.deadline) return false;
      const deadline = new Date(g.deadline);
      const daysLeft = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
      return daysLeft < 30 && daysLeft > 0;
    }).length;
  };

  const calculateGrowth = (roadmaps, days) => {
    if (roadmaps.length === 0) return 0;

    const now = new Date();
    const cutoff = new Date(now);
    cutoff.setDate(cutoff.getDate() - days);

    const recentCount = roadmaps.filter(r => 
      r.created_at && new Date(r.created_at) >= cutoff
    ).length;

    return roadmaps.length > 0 ? (recentCount / roadmaps.length) * 100 : 0;
  };

  const generateSkillData = (skills) => {
    const skillsArray = Array.isArray(skills) ? skills : [];
    
    const data = skillsArray.slice(0, 8).map(skill => ({
      name: skill.skill_name || 'Unknown',
      value: getProficiencyValue(skill.proficiency_level),
      fullMark: 100,
    }));

    setSkillData(data);
  };

  const getProficiencyValue = (level) => {
    switch (level) {
      case 'expert': return 100;
      case 'advanced': return 75;
      case 'intermediate': return 50;
      case 'beginner': return 25;
      default: return 0;
    }
  };

  const generateProgressData = (roadmaps) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    
    const data = months.slice(0, currentMonth + 1).map((month, index) => {
      const monthRoadmaps = roadmaps.filter(r => 
        r.created_at && new Date(r.created_at).getMonth() === index
      );

      return {
        month,
        completed: monthRoadmaps.filter(r => r.is_completed).length,
        started: monthRoadmaps.length,
        hours: monthRoadmaps.reduce((acc, r) => 
          acc + (r.steps?.reduce((sum, s) => sum + (s.estimated_duration_hours || 0), 0) || 0), 0
        ),
      };
    });

    setProgressData(data);
  };

  const generateActivityData = (roadmaps) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    const data = days.map((day, index) => ({
      day,
      learning: roadmaps.filter(r => 
        r.created_at && new Date(r.created_at).getDay() === index
      ).length,
      practice: 0,
      networking: 0,
    }));

    setActivityData(data);
  };

  const generateDistributionData = (roadmaps, skills, goals) => {
    const data = [
      { name: 'Learning', value: roadmaps.length || 1 },
      { name: 'Skills', value: skills.length || 1 },
      { name: 'Goals', value: goals.length || 1 },
    ];
    setDistributionData(data);
  };

  const generateMilestones = (roadmaps, skills) => {
    const milestonesList = [];

    // Ensure arrays
    const roadmapsArray = Array.isArray(roadmaps) ? roadmaps : [];
    const skillsArray = Array.isArray(skills) ? skills : [];

    // Add roadmap completion milestones
    roadmapsArray.forEach(roadmap => {
      if (roadmap && roadmap.is_completed) {
        milestonesList.push({
          id: `roadmap-${roadmap.id || Date.now()}-${Math.random()}`,
          title: `Completed: ${roadmap.title || 'Roadmap'}`,
          type: 'roadmap',
          date: roadmap.updated_at || new Date(),
          xp: 100,
        });
      }
    });

    // Add skill mastery milestones
    skillsArray.forEach(skill => {
      if (skill && skill.proficiency_level === 'expert') {
        milestonesList.push({
          id: `skill-${skill.id || Date.now()}-${Math.random()}`,
          title: `Mastered: ${skill.skill_name || 'Skill'}`,
          type: 'skill',
          date: skill.updated_at || new Date(),
          xp: 50,
        });
      }
    });

    // Sort by date and take recent 5
    const recent = milestonesList
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    setMilestones(recent);
  };

  // Export to PDF
  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      
      // Title
      doc.setFontSize(20);
      doc.setTextColor(79, 70, 229); // Indigo
      doc.text('Career Analytics Report', pageWidth / 2, 20, { align: 'center' });
      
      // Date
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, 30, { align: 'center' });
      
      // User info
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text(`User: ${user?.email || 'N/A'}`, 20, 45);
      
      // Summary Stats
      doc.setFontSize(14);
      doc.setTextColor(79, 70, 229);
      doc.text('Summary Statistics', 20, 60);
      
      const summaryData = [
        ['Metric', 'Value'],
        ['Learning Hours', analytics.summary.totalLearningHours.toString()],
        ['Courses Completed', analytics.summary.completedCourses.toString()],
        ['Skills Mastered', analytics.summary.skillsMastered.toString()],
        ['Active Goals', analytics.goals.inProgress.toString()],
        ['Completed Goals', analytics.goals.achieved.toString()],
      ];
      
      doc.autoTable({
        startY: 65,
        head: [summaryData[0]],
        body: summaryData.slice(1),
        theme: 'striped',
        headStyles: { fillColor: [79, 70, 229] },
      });
      
      // Growth Metrics
      const finalY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(14);
      doc.text('Growth Metrics', 20, finalY);
      
      const growthData = [
        ['Period', 'Growth'],
        ['Weekly', `${analytics.trends.weeklyGrowth.toFixed(1)}%`],
        ['Monthly', `${analytics.trends.monthlyGrowth.toFixed(1)}%`],
        ['Yearly', `${analytics.trends.yearlyGrowth.toFixed(1)}%`],
      ];
      
      doc.autoTable({
        startY: finalY + 5,
        head: [growthData[0]],
        body: growthData.slice(1),
        theme: 'striped',
        headStyles: { fillColor: [79, 70, 229] },
      });
      
      // Recommendations
      const recY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(14);
      doc.text('AI Recommendations', 20, recY);
      
      let recContent = '';
      if (analytics.recommendations.length > 0) {
        analytics.recommendations.forEach((rec, index) => {
          recContent += `${index + 1}. ${rec.text}\n`;
        });
      } else {
        recContent = 'No recommendations at this time.';
      }
      
      doc.setFontSize(10);
      doc.setTextColor(60, 60, 60);
      doc.text(doc.splitTextToSize(recContent, pageWidth - 40), 20, recY + 10);
      
      // Save PDF
      doc.save(`career-analytics-${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF report downloaded successfully');
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF');
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    try {
      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      
      // Summary sheet
      const summaryData = [
        ['Metric', 'Value'],
        ['Learning Hours', analytics.summary.totalLearningHours],
        ['Courses Completed', analytics.summary.completedCourses],
        ['Skills Mastered', analytics.summary.skillsMastered],
        ['Projects Completed', analytics.summary.projectsCompleted],
        ['Active Goals', analytics.goals.inProgress],
        ['Completed Goals', analytics.goals.achieved],
        ['Total Goals', analytics.goals.total],
        ['Weekly Growth', `${analytics.trends.weeklyGrowth.toFixed(1)}%`],
        ['Monthly Growth', `${analytics.trends.monthlyGrowth.toFixed(1)}%`],
        ['Yearly Growth', `${analytics.trends.yearlyGrowth.toFixed(1)}%`],
      ];
      
      const ws = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, ws, 'Summary');
      
      // Recommendations sheet
      if (analytics.recommendations.length > 0) {
        const recData = [
          ['Priority', 'Type', 'Recommendation', 'Action'],
          ...analytics.recommendations.map(rec => [
            rec.priority,
            rec.type,
            rec.text,
            rec.action || 'N/A'
          ])
        ];
        const recWs = XLSX.utils.aoa_to_sheet(recData);
        XLSX.utils.book_append_sheet(wb, recWs, 'Recommendations');
      }
      
      // Milestones sheet
      if (milestones.length > 0) {
        const milestoneData = [
          ['Title', 'Type', 'Date', 'XP'],
          ...milestones.map(m => [
            m.title,
            m.type,
            new Date(m.date).toLocaleDateString(),
            m.xp
          ])
        ];
        const milWs = XLSX.utils.aoa_to_sheet(milestoneData);
        XLSX.utils.book_append_sheet(wb, milWs, 'Milestones');
      }
      
      // Export as JSON (for data portability)
      const jsonData = {
        generatedAt: new Date().toISOString(),
        user: user?.email,
        analytics,
        milestones,
      };
      
      // Save Excel file
      XLSX.writeFile(wb, `career-analytics-${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success('Excel report downloaded successfully');
      
      // Also save JSON for data portability
      const jsonBlob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
      saveAs(jsonBlob, `career-data-${new Date().toISOString().split('T')[0]}.json`);
      
    } catch (error) {
      console.error('Error generating Excel:', error);
      toast.error('Failed to generate Excel report');
    }
  };

  // Export as JSON (raw data)
  const exportToJSON = () => {
    try {
      const exportData = {
        generatedAt: new Date().toISOString(),
        user: {
          email: user?.email,
          id: user?.id,
        },
        analytics,
        skillData,
        progressData,
        activityData,
        milestones,
        distributionData,
      };
      
      const jsonBlob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      saveAs(jsonBlob, `career-data-${new Date().toISOString().split('T')[0]}.json`);
      toast.success('JSON data exported successfully');
    } catch (error) {
      console.error('Error exporting JSON:', error);
      toast.error('Failed to export JSON data');
    }
  };

  const handleExportReport = () => {
    setShowExportMenu(!showExportMenu);
  };

  const handleShareInsights = () => {
    const shareData = {
      title: 'My Career Analytics',
      text: `Check out my career progress: ${analytics.summary.totalLearningHours} learning hours, ${analytics.summary.skillsMastered} skills mastered!`,
      url: window.location.href,
    };
    
    if (navigator.share) {
      navigator.share(shareData).catch(() => {
        navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard');
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading your analytics..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {/* Header */}
          <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-2xl shadow-2xl p-8 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            
            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm mb-4">
                  <FiBarChart2 className="w-4 h-4 mr-2" />
                  Analytics & Insights
                </div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2">
                  Track Your Progress
                </h1>
                <p className="text-white/80 max-w-2xl">
                  Monitor your career development with detailed analytics and personalized AI insights
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                  className="px-4 py-2.5 bg-white/20 backdrop-blur-sm text-white rounded-xl border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50"
                >
                  <option value="7" className="text-gray-900">Last 7 days</option>
                  <option value="30" className="text-gray-900">Last 30 days</option>
                  <option value="90" className="text-gray-900">Last 90 days</option>
                  <option value="365" className="text-gray-900">Last year</option>
                </select>
                
                <div className="relative">
                  <button
                    onClick={handleExportReport}
                    className="p-2.5 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-colors"
                    title="Export Report"
                  >
                    <FiDownload className="w-5 h-5" />
                  </button>
                  
                  {showExportMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden z-10">
                      <div className="py-1">
                        <button
                          onClick={() => {
                            exportToPDF();
                            setShowExportMenu(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400"
                        >
                          Export as PDF
                        </button>
                        <button
                          onClick={() => {
                            exportToExcel();
                            setShowExportMenu(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400"
                        >
                          Export as Excel
                        </button>
                        <button
                          onClick={() => {
                            exportToJSON();
                            setShowExportMenu(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400"
                        >
                          Export as JSON
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={handleShareInsights}
                  className="p-2.5 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-colors"
                  title="Share Insights"
                >
                  <FiShare2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-white/20">
              <div className="flex items-center space-x-2">
                <FiClock className="w-4 h-4 text-white/70" />
                <span className="text-sm">{analytics.summary.totalLearningHours} Learning Hours</span>
              </div>
              <div className="flex items-center space-x-2">
                <FiAward className="w-4 h-4 text-white/70" />
                <span className="text-sm">{analytics.summary.skillsMastered} Skills Mastered</span>
              </div>
              <div className="flex items-center space-x-2">
                <FiTarget className="w-4 h-4 text-white/70" />
                <span className="text-sm">{analytics.goals.total} Career Goals</span>
              </div>
              <div className="flex items-center space-x-2">
                <FiBookOpen className="w-4 h-4 text-white/70" />
                <span className="text-sm">{analytics.summary.completedCourses} Roadmaps Completed</span>
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl shadow-lg p-6 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-indigo-100 text-sm">Learning Hours</p>
                  <p className="text-3xl font-bold mt-2">{analytics.summary.totalLearningHours}</p>
                </div>
                <div className="p-3 bg-white/20 rounded-lg">
                  <FiClock className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-6 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-green-100 text-sm">Courses Completed</p>
                  <p className="text-3xl font-bold mt-2">{analytics.summary.completedCourses}</p>
                </div>
                <div className="p-3 bg-white/20 rounded-lg">
                  <FiBookOpen className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-purple-100 text-sm">Skills Mastered</p>
                  <p className="text-3xl font-bold mt-2">{analytics.summary.skillsMastered}</p>
                </div>
                <div className="p-3 bg-white/20 rounded-lg">
                  <FiAward className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-lg p-6 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-orange-100 text-sm">Active Goals</p>
                  <p className="text-3xl font-bold mt-2">{analytics.goals.inProgress}</p>
                </div>
                <div className="p-3 bg-white/20 rounded-lg">
                  <FiTarget className="w-6 h-6" />
                </div>
              </div>
            </div>
          </div>

          {/* Progress Overview & Growth */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 lg:col-span-2">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Progress Overview
              </h3>
              <div className="h-80">
                {progressData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={progressData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                      <XAxis dataKey="month" stroke="#6B7280" />
                      <YAxis stroke="#6B7280" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1F2937',
                          border: 'none',
                          borderRadius: '12px',
                          color: '#F9FAFB',
                          padding: '12px',
                        }}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="completed" 
                        stroke="#3B82F6" 
                        strokeWidth={3}
                        dot={{ r: 4, fill: '#3B82F6' }}
                        activeDot={{ r: 6 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="started" 
                        stroke="#10B981" 
                        strokeWidth={3}
                        dot={{ r: 4, fill: '#10B981' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="hours" 
                        stroke="#F59E0B" 
                        strokeWidth={3}
                        dot={{ r: 4, fill: '#F59E0B' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-500">
                    No progress data available
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Growth Metrics
              </h3>
              <div className="space-y-4">
                <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Weekly Growth</p>
                  <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                    {analytics.trends.weeklyGrowth.toFixed(1)}%
                  </p>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Monthly Growth</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">
                    {analytics.trends.monthlyGrowth.toFixed(1)}%
                  </p>
                </div>
                <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Yearly Growth</p>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
                    {analytics.trends.yearlyGrowth.toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Skills & Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Skill Proficiency */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Skill Proficiency
              </h3>
              <div className="h-80">
                {skillData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillData}>
                      <PolarGrid stroke="#374151" strokeDasharray="3 3" />
                      <PolarAngleAxis dataKey="name" stroke="#6B7280" tick={{ fill: '#6B7280' }} />
                      <PolarRadiusAxis stroke="#6B7280" />
                      <Radar
                        name="Skills"
                        dataKey="value"
                        stroke="#3B82F6"
                        fill="#3B82F6"
                        fillOpacity={0.3}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1F2937',
                          border: 'none',
                          borderRadius: '12px',
                          color: '#F9FAFB',
                        }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-500">
                    No skills data available
                  </div>
                )}
              </div>
            </div>

            {/* Activity Distribution */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Activity Distribution
              </h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      dataKey="value"
                    >
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1F2937',
                        border: 'none',
                        borderRadius: '12px',
                        color: '#F9FAFB',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Weekly Activity */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Weekly Activity
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis dataKey="day" stroke="#6B7280" />
                  <YAxis stroke="#6B7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#F9FAFB',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="learning" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="practice" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="networking" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Goals & Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 lg:col-span-2">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Goal Progress
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600 dark:text-gray-400">Achieved Goals</span>
                    <span className="font-medium text-green-600 dark:text-green-400">
                      {analytics.goals.achieved}/{analytics.goals.total || 1}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 rounded-full"
                      style={{ width: `${(analytics.goals.achieved / (analytics.goals.total || 1)) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600 dark:text-gray-400">In Progress</span>
                    <span className="font-medium text-indigo-600 dark:text-indigo-400">
                      {analytics.goals.inProgress}/{analytics.goals.total || 1}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${(analytics.goals.inProgress / (analytics.goals.total || 1)) * 100}%` }}
                    />
                  </div>
                </div>

                {analytics.goals.atRisk > 0 && (
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600 dark:text-gray-400">At Risk</span>
                      <span className="font-medium text-red-600 dark:text-red-400">
                        {analytics.goals.atRisk}/{analytics.goals.total || 1}
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-red-500 rounded-full"
                        style={{ width: `${(analytics.goals.atRisk / (analytics.goals.total || 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* AI Recommendations */}
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                  <HiOutlineSparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  AI Recommendations
                </h3>
              </div>
              
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {analytics.recommendations.length > 0 ? (
                  analytics.recommendations.map((rec, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg border-l-4 ${
                        rec.priority === 'high' 
                          ? 'border-red-500 bg-red-50 dark:bg-red-900/10' 
                          : rec.priority === 'medium'
                          ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/10'
                          : 'border-green-500 bg-green-50 dark:bg-green-900/10'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-sm text-gray-800 dark:text-gray-200">{rec.text}</p>
                          {rec.action && (
                            <button
                              onClick={() => window.location.href = rec.action}
                              className="mt-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center"
                            >
                              Take action
                              <FiZap className="w-3 h-3 ml-1" />
                            </button>
                          )}
                        </div>
                        <span className={`ml-2 text-xs font-medium px-2 py-1 rounded-full ${
                          rec.priority === 'high'
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : rec.priority === 'medium'
                            ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                            : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        }`}>
                          {rec.priority}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <HiOutlineSparkles className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      No recommendations at this time
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                      Add more skills, goals, and roadmaps to get personalized insights
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Milestones */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Recent Milestones
            </h3>
            <div className="space-y-3">
              {milestones.length > 0 ? (
                milestones.map((milestone) => (
                  <div
                    key={milestone.id}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        milestone.type === 'roadmap' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-purple-100 dark:bg-purple-900/30'
                      }`}>
                        {milestone.type === 'roadmap' ? (
                          <FiTarget className="w-5 h-5 text-green-600 dark:text-green-400" />
                        ) : (
                          <FiAward className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {milestone.title}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {new Date(milestone.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-lg text-sm font-medium">
                      +{milestone.xp} XP
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No milestones yet. Start your journey to earn your first milestone!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;