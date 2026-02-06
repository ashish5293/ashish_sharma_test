#!/usr/bin/env python3
"""
Weekly Tinder Metrics Analyzer
Analyzes daily data and generates weekly summary
"""

import csv
import os
from datetime import datetime, timedelta
from pathlib import Path
from collections import defaultdict


class WeeklyAnalyzer:
    def __init__(self, year=None, month=None):
        self.data_dir = Path(__file__).parent.parent.parent / "data" / "metrics"
        self.year = year or datetime.now().year
        self.month = month or datetime.now().month
        
    def load_daily_data(self):
        """Load daily tracking data for the month"""
        year_month = f"{self.year}-{self.month:02d}"
        filename = self.data_dir / str(self.year) / f"daily-tracking-{year_month}.csv"
        
        if not filename.exists():
            print(f"❌ No data file found: {filename}")
            return []
        
        data = []
        with open(filename, 'r') as f:
            reader = csv.DictReader(f)
            for row in reader:
                # Convert numeric fields
                for key in row:
                    if key not in ['Date', 'Day_of_Week', 'Notes']:
                        try:
                            row[key] = float(row[key]) if row[key] else 0
                        except ValueError:
                            row[key] = 0
                data.append(row)
        
        return data
    
    def get_week_start(self, date_str):
        """Get the Monday of the week for a given date"""
        date = datetime.strptime(date_str, "%Y-%m-%d")
        monday = date - timedelta(days=date.weekday())
        return monday.strftime("%Y-%m-%d")
    
    def analyze_week(self, week_data):
        """Analyze a week's worth of data"""
        if not week_data:
            return None
        
        totals = defaultdict(float)
        days_active = len(week_data)
        
        # Sum up totals
        for day in week_data:
            totals['swipes_left'] += day['Swipes_Left']
            totals['swipes_right'] += day['Swipes_Right']
            totals['total_swipes'] += day['Total_Swipes']
            totals['matches'] += day['Matches_Received']
            totals['messages_sent'] += day['Messages_Sent']
            totals['replies_received'] += day['Replies_Received']
            totals['new_conversations'] += day['New_Conversations']
            totals['unmatches'] += day['Unmatches']
            totals['total_minutes'] += day['Total_Minutes']
            totals['sessions'] += day['Session_Count']
        
        # Calculate percentages and averages
        right_swipe_pct = (totals['swipes_right'] / totals['total_swipes'] * 100) if totals['total_swipes'] > 0 else 0
        match_rate = (totals['matches'] / totals['swipes_right'] * 100) if totals['swipes_right'] > 0 else 0
        reply_rate = (totals['replies_received'] / totals['messages_sent'] * 100) if totals['messages_sent'] > 0 else 0
        avg_matches_per_day = totals['matches'] / days_active if days_active > 0 else 0
        avg_session_duration = totals['total_minutes'] / totals['sessions'] if totals['sessions'] > 0 else 0
        net_new_matches = totals['matches'] - totals['unmatches']
        
        # Get final total active matches (from last day of week)
        total_active_matches = week_data[-1]['Total_Active_Matches']
        conversations_active = week_data[-1]['Existing_Conversations']
        
        return {
            'total_swipes': int(totals['total_swipes']),
            'right_swipes': int(totals['swipes_right']),
            'right_swipe_pct': round(right_swipe_pct, 2),
            'total_matches': int(totals['matches']),
            'match_rate': round(match_rate, 2),
            'avg_matches_per_day': round(avg_matches_per_day, 2),
            'messages_sent': int(totals['messages_sent']),
            'replies_received': int(totals['replies_received']),
            'reply_rate': round(reply_rate, 2),
            'conversations_started': int(totals['new_conversations']),
            'conversations_active': int(conversations_active),
            'unmatches': int(totals['unmatches']),
            'net_new_matches': int(net_new_matches),
            'total_active_matches': int(total_active_matches),
            'avg_session_duration': round(avg_session_duration, 1),
            'total_app_time': int(totals['total_minutes']),
            'days_active': days_active
        }
    
    def group_by_week(self, daily_data):
        """Group daily data by week"""
        weeks = defaultdict(list)
        
        for day in daily_data:
            week_start = self.get_week_start(day['Date'])
            weeks[week_start].append(day)
        
        return weeks
    
    def print_weekly_summary(self, week_start, week_data, analysis):
        """Print formatted weekly summary"""
        print("\n" + "="*70)
        print(f"📅 WEEK OF {week_start}")
        print("="*70)
        
        print(f"\n📱 ACTIVITY ({analysis['days_active']} days active)")
        print(f"   • Total swipes: {analysis['total_swipes']:,}")
        print(f"   • Right swipes: {analysis['right_swipes']:,} ({analysis['right_swipe_pct']}%)")
        print(f"   • Sessions: {int(sum(d['Session_Count'] for d in week_data))}")
        print(f"   • Total time: {analysis['total_app_time']} minutes ({analysis['avg_session_duration']} min/session)")
        
        print(f"\n💑 MATCHES")
        print(f"   • New matches: {analysis['total_matches']}")
        print(f"   • Match rate: {analysis['match_rate']}%")
        print(f"   • Avg per day: {analysis['avg_matches_per_day']}")
        print(f"   • Unmatches: {analysis['unmatches']}")
        print(f"   • Net new: {analysis['net_new_matches']}")
        print(f"   • Total active: {analysis['total_active_matches']}")
        
        print(f"\n💬 CONVERSATIONS")
        print(f"   • Messages sent: {analysis['messages_sent']}")
        print(f"   • Replies received: {analysis['replies_received']}")
        print(f"   • Reply rate: {analysis['reply_rate']}%")
        print(f"   • New conversations: {analysis['conversations_started']}")
        print(f"   • Active conversations: {analysis['conversations_active']}")
        
        print("\n" + "="*70)
    
    def generate_insights(self, analysis):
        """Generate insights and recommendations"""
        insights = []
        
        # Right swipe analysis
        if analysis['right_swipe_pct'] < 10:
            insights.append("⚠️  Very selective (<10% right swipe). Consider being slightly less selective.")
        elif analysis['right_swipe_pct'] > 50:
            insights.append("⚠️  High right swipe rate (>50%). Algorithm may penalize. Be more selective.")
        elif 15 <= analysis['right_swipe_pct'] <= 30:
            insights.append("✅ Optimal right swipe rate (15-30%). Good selectiveness!")
        
        # Match rate analysis
        if analysis['match_rate'] < 3:
            insights.append("📉 Low match rate (<3%). Consider profile optimization.")
        elif analysis['match_rate'] > 15:
            insights.append("🔥 Excellent match rate (>15%)! Profile is performing well.")
        elif 5 <= analysis['match_rate'] <= 10:
            insights.append("✅ Solid match rate (5-10%). Room for improvement.")
        
        # Reply rate analysis
        if analysis['messages_sent'] > 0:
            if analysis['reply_rate'] < 30:
                insights.append("💬 Low reply rate (<30%). Improve message quality/personalization.")
            elif analysis['reply_rate'] > 60:
                insights.append("🎯 Great reply rate (>60%)! Your messages are working.")
        
        # Unmatch rate analysis
        if analysis['total_matches'] > 0:
            unmatch_rate = (analysis['unmatches'] / analysis['total_matches']) * 100
            if unmatch_rate > 30:
                insights.append(f"⚠️  High unmatch rate ({unmatch_rate:.0f}%). Focus on quality interactions.")
        
        return insights
    
    def run(self):
        """Main execution"""
        print("\n📊 TINDER WEEKLY ANALYZER")
        print(f"   Analyzing: {self.year}-{self.month:02d}\n")
        
        daily_data = self.load_daily_data()
        if not daily_data:
            return
        
        print(f"✅ Loaded {len(daily_data)} days of data")
        
        weeks = self.group_by_week(daily_data)
        
        for week_start in sorted(weeks.keys()):
            week_data = weeks[week_start]
            analysis = self.analyze_week(week_data)
            
            if analysis:
                self.print_weekly_summary(week_start, week_data, analysis)
                
                # Generate insights
                insights = self.generate_insights(analysis)
                if insights:
                    print("\n💡 INSIGHTS & RECOMMENDATIONS")
                    for insight in insights:
                        print(f"   {insight}")
                    print()


if __name__ == "__main__":
    import sys
    
    if len(sys.argv) == 3:
        year = int(sys.argv[1])
        month = int(sys.argv[2])
        analyzer = WeeklyAnalyzer(year, month)
    else:
        analyzer = WeeklyAnalyzer()
    
    analyzer.run()
