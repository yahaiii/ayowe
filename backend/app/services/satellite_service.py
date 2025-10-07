"""
AyéWò Satellite Change Detection Service
Core satellite data processing and change detection algorithms
"""

import os
import json
from datetime import datetime, timedelta
from typing import List, Dict, Any, Tuple
import numpy as np
from shapely.geometry import box
import matplotlib
matplotlib.use('Agg')  # Use non-interactive backend for Docker/headless
import matplotlib.pyplot as plt
from matplotlib.colors import ListedColormap
import requests

from ..core.config import settings

class SatelliteProcessor:
    """Core satellite data processing and change detection"""

    def detect_changes(self, before_image: Dict, after_image: Dict, method: str = "ndvi") -> Tuple[np.ndarray, Dict]:
        """Detect changes between before and after images using NDVI or RGB differencing."""
        if method == "ndvi":
            before_ndvi = self.calculate_ndvi(before_image["B04"], before_image["B08"])
            after_ndvi = self.calculate_ndvi(after_image["B04"], after_image["B08"])
            ndvi_diff = after_ndvi - before_ndvi
            change_mask = np.abs(ndvi_diff) > settings.NDVI_THRESHOLD
            total_pixels = change_mask.size
            changed_pixels = np.sum(change_mask)
            change_percentage = (changed_pixels / total_pixels) * 100
            metadata = {
                "method": "ndvi",
                "threshold": settings.NDVI_THRESHOLD,
                "total_pixels": int(total_pixels),
                "changed_pixels": int(changed_pixels),
                "change_percentage": float(change_percentage),
                "mean_ndvi_before": float(np.nanmean(before_ndvi)),
                "mean_ndvi_after": float(np.nanmean(after_ndvi)),
                "mean_ndvi_difference": float(np.nanmean(ndvi_diff))
            }
        else:
            before_rgb = np.stack([before_image["B04"], before_image["B03"], before_image["B02"]], axis=-1)
            after_rgb = np.stack([after_image["B04"], after_image["B03"], after_image["B02"]], axis=-1)
            rgb_diff = np.linalg.norm(after_rgb - before_rgb, axis=-1)
            rgb_diff_norm = rgb_diff / np.max(rgb_diff) if np.max(rgb_diff) > 0 else rgb_diff
            change_mask = rgb_diff_norm > settings.CHANGE_THRESHOLD
            total_pixels = change_mask.size
            changed_pixels = np.sum(change_mask)
            change_percentage = (changed_pixels / total_pixels) * 100
            metadata = {
                "method": "rgb",
                "threshold": settings.CHANGE_THRESHOLD,
                "total_pixels": int(total_pixels),
                "changed_pixels": int(changed_pixels),
                "change_percentage": float(change_percentage),
                "mean_rgb_difference": float(np.nanmean(rgb_diff_norm))
            }
        return change_mask, metadata

    def calculate_ndvi(self, red: np.ndarray, nir: np.ndarray) -> np.ndarray:
        """Calculate NDVI from red and NIR bands."""
        ndvi = (nir - red) / (nir + red + 1e-6)
        return ndvi

    def create_visualization(self,
        before_image: Dict,
        after_image: Dict,
        change_mask: np.ndarray,
        output_path: str,
        aoi_name: str,
        aoi_bounds: List[float] = None) -> str:
        """Create before/after visualization with change overlay and AOI bounding box."""
        import scipy.ndimage
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        fig, axes = plt.subplots(1, 3, figsize=(20, 8), dpi=100)
        # Before image
        before_rgb = np.stack([
            before_image["B04"],
            before_image["B03"],
            before_image["B02"]
        ], axis=-1)
        before_rgb_norm = np.clip((before_rgb - np.percentile(before_rgb, 2)) /
                                (np.percentile(before_rgb, 98) - np.percentile(before_rgb, 2)), 0, 1)
        before_rgb_blur = scipy.ndimage.gaussian_filter(before_rgb_norm, sigma=(1, 1, 0))
        axes[0].imshow(before_rgb_blur)
        axes[0].set_title(f"Before: {before_image['datetime'][:10]}", fontsize=14, fontweight='bold')
        axes[0].axis('off')
        # Overlay AOI bounding box if provided
        if aoi_bounds:
            min_lat, min_lon, max_lat, max_lon = aoi_bounds
            extent = before_image.get('extent', aoi_bounds)
            img_h, img_w = before_rgb_blur.shape[:2]
            def latlon_to_pixel(lat, lon, extent, img_w, img_h):
                min_lat, min_lon, max_lat, max_lon = extent
                x = int((lon - min_lon) / (max_lon - min_lon) * img_w)
                y = int((max_lat - lat) / (max_lat - min_lat) * img_h)
                return x, y
            x0, y0 = latlon_to_pixel(max_lat, min_lon, extent, img_w, img_h)
            x1, y1 = latlon_to_pixel(min_lat, max_lon, extent, img_w, img_h)
            rect = plt.Rectangle((x0, y0), x1-x0, y1-y0, linewidth=2, edgecolor='yellow', facecolor='none')
            axes[0].add_patch(rect)
        # After image
        after_rgb = np.stack([
            after_image["B04"],
            after_image["B03"],
            after_image["B02"]
        ], axis=-1)
        after_rgb_norm = np.clip((after_rgb - np.percentile(after_rgb, 2)) /
                               (np.percentile(after_rgb, 98) - np.percentile(after_rgb, 2)), 0, 1)
        after_rgb_blur = scipy.ndimage.gaussian_filter(after_rgb_norm, sigma=(1, 1, 0))
        axes[1].imshow(after_rgb_blur)
        axes[1].set_title(f"After: {after_image['datetime'][:10]}", fontsize=14, fontweight='bold')
        axes[1].axis('off')
        if aoi_bounds:
            extent = after_image.get('extent', aoi_bounds)
            img_h, img_w = after_rgb_blur.shape[:2]
            x0, y0 = latlon_to_pixel(max_lat, min_lon, extent, img_w, img_h)
            x1, y1 = latlon_to_pixel(min_lat, max_lon, extent, img_w, img_h)
            rect = plt.Rectangle((x0, y0), x1-x0, y1-y0, linewidth=2, edgecolor='yellow', facecolor='none')
            axes[1].add_patch(rect)
        # Change detection overlay
        change_mask_blur = scipy.ndimage.gaussian_filter(change_mask, sigma=1)
        colors = ['lightgray', 'red']
        cmap = ListedColormap(colors)
        axes[2].imshow(after_rgb_blur)
        change_overlay = axes[2].imshow(change_mask_blur, alpha=0.6, cmap=cmap, vmin=0, vmax=1)
        axes[2].set_title("Change Detection\n(Red = Changed Areas)", fontsize=14, fontweight='bold')
        axes[2].axis('off')
        cbar = plt.colorbar(change_overlay, ax=axes[2], shrink=0.6, aspect=30)
        cbar.set_ticks([0, 1])
        cbar.set_ticklabels(['No Change', 'Change Detected'])
        percent_changed = 100 * np.mean(change_mask)
        axes[2].text(0.5, -0.12, f"Changed Area: {percent_changed:.1f}%", fontsize=13,
                     color='red', fontweight='bold', ha='center', va='center', transform=axes[2].transAxes)
        plt.suptitle(f"AyéWò Satellite Change Detection\n{aoi_name.replace('_', ' ')}", 
                    fontsize=18, fontweight='bold', y=0.98)
        plt.tight_layout()
        plt.subplots_adjust(top=0.85)
        plt.savefig(output_path, dpi=300, bbox_inches='tight', 
                   facecolor='white', edgecolor='none', format='png')
        plt.close()
        print(f"✅ Visualization successfully saved to {output_path}")
        if os.path.exists(output_path):
            file_size = os.path.getsize(output_path)
            print(f"📊 Visualization file size: {file_size} bytes")
            return output_path
        else:
            print(f"❌ Visualization file not found at {output_path}")
            return None


def run_change_detection_pipeline(aoi_bounds: List[float] = None,
                                 aoi_name: str = None,
                                 before_date: str = None,
                                 after_date: str = None) -> Dict:
    """Run the complete change detection pipeline for MVP"""
    if aoi_bounds is None:
        aoi_bounds = settings.DEFAULT_AOI_BOUNDS
    if aoi_name is None:
        aoi_name = settings.DEFAULT_AOI_NAME
    if before_date is None:
        before_date = (datetime.now() - timedelta(days=60)).strftime("%Y-%m-%d")
    if after_date is None:
        after_date = datetime.now().strftime("%Y-%m-%d")
    
    processor = SatelliteProcessor()
    
    try:
        # Create mock data for MVP
        print("Creating mock satellite data for demonstration...")
        
        # Create mock before and after images with synthetic data
        before_image = {
            "B04": np.random.rand(100, 100) * 0.5,  # Red band
            "B03": np.random.rand(100, 100) * 0.4,  # Green band
            "B02": np.random.rand(100, 100) * 0.3,  # Blue band
            "B08": np.random.rand(100, 100) * 0.6,  # NIR band
            "datetime": before_date,
            "extent": aoi_bounds
        }
        
        after_image = {
            "B04": np.random.rand(100, 100) * 0.5 + 0.1,  # Slightly different
            "B03": np.random.rand(100, 100) * 0.4 + 0.1,
            "B02": np.random.rand(100, 100) * 0.3 + 0.1,
            "B08": np.random.rand(100, 100) * 0.6 + 0.1,
            "datetime": after_date,
            "extent": aoi_bounds
        }
        
        # Add some synthetic changes
        change_area = np.zeros((100, 100))
        change_area[30:50, 40:60] = 1  # Create a change area
        after_image["B04"][30:50, 40:60] += 0.3
        after_image["B03"][30:50, 40:60] -= 0.2
        
        # Detect changes
        change_mask, metadata = processor.detect_changes(before_image, after_image, method="ndvi")
        
        # Create outputs
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
        
        # Visualization
        viz_filename = f"{aoi_name}_change_detection_{timestamp}.png"
        viz_path = os.path.join(settings.OUTPUT_DIR, viz_filename)
        processor.create_visualization(before_image, after_image, change_mask, viz_path, aoi_name, aoi_bounds)
        
        # Compile results
        results = {
            "aoi_name": aoi_name,
            "aoi_bounds": aoi_bounds,
            "before_date": before_date,
            "after_date": after_date,
            "before_cloud_cover": 5.0,  # Mock data
            "after_cloud_cover": 3.0,   # Mock data
            "change_detection": metadata,
            "outputs": {
                "visualization": f"/outputs/{viz_filename}",
                "metadata": f"/outputs/{aoi_name}_metadata_{timestamp}.json"
            }
        }
        
        # Save metadata as JSON
        metadata_full_path = os.path.join(settings.OUTPUT_DIR, f"{aoi_name}_metadata_{timestamp}.json")
        with open(metadata_full_path, 'w') as f:
            json.dump(results, f, indent=2)
        
        return results
        
    except Exception as e:
        print(f"Pipeline error: {e}")
        return {
            "aoi_name": aoi_name,
            "aoi_bounds": aoi_bounds,
            "error": str(e),
            "change_detection": {
                "method": "ndvi",
                "total_pixels": 0,
                "changed_pixels": 0,
                "change_percentage": 0.0
            }
        }