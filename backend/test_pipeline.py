# AyéWò MVP Test Script
# Quick test of the change detection pipeline

from app.services.satellite_service import run_change_detection_pipeline
import sys
import json

def main():
    """Run a simple test of the change detection pipeline"""
    
    print("🛰️ AyéWò Change Detection Test")
    print("="*50)
    
    try:
        # Run change detection with default parameters (Abuja AOI)
        print("Running change detection for Abuja...")
        print("This may take a few minutes to download and process satellite imagery...")
        
        results = run_change_detection_pipeline()
        
        print("\n✅ Change Detection Complete!")
        print(f"Area: {results['aoi_name']}")
        print(f"Time period: {results['before_date']} → {results['after_date']}")
        print(f"Change detected: {results['change_detection']['change_percentage']:.2f}%")
        print(f"Changed pixels: {results['change_detection']['changed_pixels']:,}")
        
        print(f"\nOutputs saved:")
        for output_type, path in results['outputs'].items():
            print(f"  - {output_type}: {path}")
        
        print("\n🎉 Test completed successfully!")
        
    except Exception as e:
        print(f"\n❌ Test failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()