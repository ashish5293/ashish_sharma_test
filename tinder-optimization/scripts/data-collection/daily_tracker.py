#!/usr/bin/env python3
"""
Daily Tinder Metrics Tracker
Interactive script to record daily metrics
"""

import csv
import os
from datetime import datetime
from pathlib import Path


class TinderDailyTracker:
    def __init__(self):
        self.data_dir = Path(__file__).parent.parent.parent / "data" / "metrics"
        self.date = datetime.now().strftime("%Y-%m-%d")
        self.day_of_week = datetime.now().strftime("%A")
        
    def get_input(self, prompt, default="0", input_type=int):
        """Get user input with default value"""
        try:
            value = input(f"{prompt} [{default}]: ").strip()
            if value == "":
                value = default
            return input_type(value) if input_type != str else value
        except ValueError:
            print(f"Invalid input, using default: {default}")
            return input_type(default) if input_type != str else default
    
    def calculate_percentage(self, part, total):
        """Calculate percentage safely"""
        if total == 0:
            return 0.0
        return round((part / total) * 100, 2)
    
    def collect_metrics(self):
        """Collect daily metrics from user"""
        print("\n" + "="*60)
        print(f"📊 TINDER DAILY METRICS - {self.date} ({self.day_of_week})")
        print("="*60)
        
        print("\n1️⃣ SWIPING ACTIVITY")
        swipes_left = self.get_input("   Swipes LEFT (pass)", "0", int)
        swipes_right = self.get_input("   Swipes RIGHT (like)", "0", int)
        total_swipes = swipes_left + swipes_right
        right_swipe_pct = self.calculate_percentage(swipes_right, total_swipes)
        
        print(f"   → Total swipes: {total_swipes}")
        print(f"   → Right swipe %: {right_swipe_pct}%")
        
        print("\n2️⃣ MATCHING")
        matches_received = self.get_input("   New MATCHES today", "0", int)
        match_rate = self.calculate_percentage(matches_received, swipes_right)
        incoming_likes = self.get_input("   Incoming LIKES (Gold only, -1 if N/A)", "-1", int)
        
        print(f"   → Match rate: {match_rate}%")
        
        print("\n3️⃣ MESSAGING")
        messages_sent = self.get_input("   Messages SENT", "0", int)
        replies_received = self.get_input("   REPLIES received", "0", int)
        reply_rate = self.calculate_percentage(replies_received, messages_sent)
        
        print(f"   → Reply rate: {reply_rate}%")
        
        print("\n4️⃣ CONVERSATIONS")
        new_conversations = self.get_input("   NEW conversations started", "0", int)
        existing_conversations = self.get_input("   EXISTING conversations continued", "0", int)
        unmatches = self.get_input("   UNMATCHES", "0", int)
        total_active_matches = self.get_input("   Total ACTIVE matches (current count)", "0", int)
        
        print("\n5️⃣ APP USAGE")
        session_count = self.get_input("   Number of SESSIONS (times opened app)", "1", int)
        total_minutes = self.get_input("   Total TIME spent (minutes)", "15", int)
        
        print("\n6️⃣ NOTES")
        notes = self.get_input("   Any notes or observations?", "", str)
        
        return {
            "Date": self.date,
            "Day_of_Week": self.day_of_week,
            "Swipes_Left": swipes_left,
            "Swipes_Right": swipes_right,
            "Total_Swipes": total_swipes,
            "Right_Swipe_Percentage": right_swipe_pct,
            "Matches_Received": matches_received,
            "Match_Rate_Percentage": match_rate,
            "Incoming_Likes": incoming_likes if incoming_likes != -1 else "",
            "Messages_Sent": messages_sent,
            "Replies_Received": replies_received,
            "Reply_Rate_Percentage": reply_rate,
            "New_Conversations": new_conversations,
            "Existing_Conversations": existing_conversations,
            "Unmatches": unmatches,
            "Total_Active_Matches": total_active_matches,
            "Session_Count": session_count,
            "Total_Minutes": total_minutes,
            "Notes": notes
        }
    
    def save_metrics(self, metrics):
        """Save metrics to CSV file"""
        year_month = datetime.now().strftime("%Y-%m")
        year_dir = self.data_dir / datetime.now().strftime("%Y")
        year_dir.mkdir(exist_ok=True)
        
        filename = year_dir / f"daily-tracking-{year_month}.csv"
        
        # Check if file exists
        file_exists = filename.exists()
        
        # Write to CSV
        with open(filename, 'a', newline='') as f:
            writer = csv.DictWriter(f, fieldnames=metrics.keys())
            
            if not file_exists:
                writer.writeheader()
            
            writer.writerow(metrics)
        
        print("\n✅ Metrics saved successfully!")
        print(f"📁 File: {filename}")
        
    def display_summary(self, metrics):
        """Display summary of entered metrics"""
        print("\n" + "="*60)
        print("📋 SUMMARY")
        print("="*60)
        print(f"Date: {metrics['Date']} ({metrics['Day_of_Week']})")
        print(f"\n📱 Activity:")
        print(f"   • Swipes: {metrics['Total_Swipes']} ({metrics['Right_Swipe_Percentage']}% right)")
        print(f"   • Sessions: {metrics['Session_Count']} ({metrics['Total_Minutes']} minutes)")
        print(f"\n💑 Results:")
        print(f"   • Matches: {metrics['Matches_Received']} ({metrics['Match_Rate_Percentage']}% rate)")
        print(f"   • Conversations: {metrics['New_Conversations']} new, {metrics['Existing_Conversations']} continued")
        print(f"   • Reply rate: {metrics['Reply_Rate_Percentage']}%")
        print(f"\n📊 Current:")
        print(f"   • Active matches: {metrics['Total_Active_Matches']}")
        if metrics['Notes']:
            print(f"\n📝 Notes: {metrics['Notes']}")
        print("="*60)
    
    def run(self):
        """Main execution"""
        print("\n🎯 Welcome to Tinder Daily Tracker")
        print("   Quick and easy daily metrics logging\n")
        
        metrics = self.collect_metrics()
        self.display_summary(metrics)
        
        # Confirm save
        save = input("\n💾 Save these metrics? (Y/n): ").strip().lower()
        if save == "" or save == "y" or save == "yes":
            self.save_metrics(metrics)
        else:
            print("❌ Metrics not saved.")


if __name__ == "__main__":
    tracker = TinderDailyTracker()
    tracker.run()
