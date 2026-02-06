from setuptools import setup, find_packages

setup(
    name="tinder-algorithm-research",
    version="1.0.0",
    description="Tinder Algorithm Optimization Research Framework for Male Profiles",
    packages=find_packages(),
    python_requires=">=3.9",
    install_requires=[
        "numpy>=1.24.0",
        "pandas>=2.0.0",
        "scipy>=1.11.0",
        "matplotlib>=3.7.0",
        "seaborn>=0.12.0",
        "scikit-learn>=1.3.0",
        "pydantic>=2.0.0",
        "rich>=13.0.0",
        "click>=8.1.0",
        "PyYAML>=6.0",
        "jsonschema>=4.17.0",
        "tabulate>=0.9.0",
    ],
    entry_points={
        "console_scripts": [
            "tinder-research=cli:main",
        ],
    },
)
